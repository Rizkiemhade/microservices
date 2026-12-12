import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { CircuitOpenError } from '../failures.js'
import { backoffDelay, createBreaker, retry } from '../resilience.js'

function failing(times, makeError = () => Object.assign(new Error('gagal sementara'), { status: 503 })) {
  let count = 0
  return {
    calls: () => count,
    task: async () => {
      count++
      if (count <= times) throw makeError(count)
      return 'ok'
    },
  }
}

describe('backoffDelay', () => {
  it('memilih jeda acak di bawah batas exponential backoff dan capMs', () => {
    assert.equal(backoffDelay(0, { baseMs: 100, capMs: 1000 }, () => 0.5), 50)
    assert.equal(backoffDelay(2, { baseMs: 100, capMs: 1000 }, () => 0.5), 200)
    assert.equal(backoffDelay(5, { baseMs: 100, capMs: 1000 }, () => 0.5), 500)
  })
})

describe('retry', () => {
  const base = { retries: 2, baseMs: 100, capMs: 1000, random: () => 0.5 }

  it('berhasil setelah kegagalan sementara', async () => {
    let clock = 0
    const waits = []
    const { task, calls } = failing(2)

    const result = await retry(task, {
      ...base,
      now: () => clock,
      wait: async (ms) => {
        waits.push(ms)
        clock += ms
      },
    })

    assert.equal(result, 'ok')
    assert.equal(calls(), 3)
    assert.deepEqual(waits, [50, 100])
  })

  it('tidak mengulang kalau shouldRetry mengembalikan false', async () => {
    const { task, calls } = failing(3)
    await assert.rejects(
      retry(task, {
        ...base,
        shouldRetry: () => false,
        wait: async () => {},
      }),
    )
    assert.equal(calls(), 1)
  })

  it('menghormati header Retry-After bila lebih besar dari jeda backoff', async () => {
    let clock = 0
    const waits = []
    const { task } = failing(1, () => Object.assign(new Error('429'), { retryAfterMs: 500 }))

    await retry(task, {
      ...base,
      now: () => clock,
      wait: async (ms) => {
        waits.push(ms)
        clock += ms
      },
    })

    assert.deepEqual(waits, [500])
  })

  it('berhenti lebih awal kalau sisa anggaran tidak cukup untuk menunggu', async () => {
    let clock = 0
    const waits = []
    const { task, calls } = failing(10)

    await assert.rejects(
      retry(task, {
        ...base,
        budgetMs: 40,
        now: () => clock,
        wait: async (ms) => {
          waits.push(ms)
          clock += ms
        },
      }),
    )
    assert.equal(calls(), 1)
    assert.deepEqual(waits, [])
  })
})

describe('createBreaker', () => {
  it('terbuka setelah failureThreshold dan pulih melalui half-open', async () => {
    let clock = 0
    const breaker = createBreaker({
      name: 'test-service',
      failureThreshold: 3,
      resetMs: 1000,
      isFailure: (err) => err.status >= 500,
      now: () => clock,
    })

    // 4xx tidak dihitung sebagai kegagalan service
    await assert.rejects(
      breaker.execute(async () => {
        throw Object.assign(new Error('not found'), { status: 404 })
      }),
    )
    assert.equal(breaker.snapshot().state, 'closed')
    assert.equal(breaker.snapshot().failures, 0)

    // 3 kegagalan 5xx berturut-turut membuka breaker
    for (let i = 0; i < 3; i++) {
      await assert.rejects(
        breaker.execute(async () => {
          throw Object.assign(new Error('down'), { status: 503 })
        }),
      )
    }
    assert.equal(breaker.snapshot().state, 'open')

    // Ditolak seketika dengan CircuitOpenError sebelum resetMs
    await assert.rejects(
      breaker.execute(async () => 'tidak-dijalankan'),
      (err) => err instanceof CircuitOpenError,
    )

    // Setelah resetMs lewat, masuk half-open dan pulih saat berhasil
    clock += 1000
    const res = await breaker.execute(async () => 'pulih')
    assert.equal(res, 'pulih')
    assert.equal(breaker.snapshot().state, 'closed')
    assert.equal(breaker.snapshot().failures, 0)
  })
})
