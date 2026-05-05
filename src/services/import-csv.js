import { createReadStream } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parse } from 'csv-parse'

const tasksCsvPath = new URL('../../tasks.csv', import.meta.url)
const DEFAULT_BASE_URL = 'http://localhost:3333'

export async function importTasksFromCsv(
  csvPath = tasksCsvPath,
  baseUrl = DEFAULT_BASE_URL,
) {
  const url = new URL('/tasks', baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`)

  const source =
    typeof csvPath === 'string' ? resolve(csvPath) : csvPath

  const parser = createReadStream(source).pipe(
    parse({
      from_line: 2,
      columns: ['title', 'description'],
      trim: true,
      skip_empty_lines: true,
    }),
  )

  for await (const record of parser) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: record.title,
        description: record.description,
      }),
    })

    if (!res.ok) {
      const text = await res.text()
      throw new Error(`POST ${url} falhou (${res.status}): ${text}`)
    }
  }
}

const isMain =
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href

if (isMain) {
  importTasksFromCsv().catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
}
