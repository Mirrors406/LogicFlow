import { getCrossPointOfLine, isInSegment } from '../../src/algorithm/edge'

describe('algorithm/edge', () => {
  // one intersection
  test('one intersection', () => {
    const line1 = [
      {
        x: 0,
        y: 0,
      },
      {
        x: 10,
        y: 10,
      },
    ]
    const line2 = [
      {
        x: 10,
        y: 0,
      },
      {
        x: 0,
        y: 10,
      },
    ]
    expect(
      getCrossPointOfLine(line1[0], line1[1], line2[0], line2[1]),
    ).toBeTruthy()
  })
  // multiple intersection
  test('multiple intersection', () => {
    const line1 = [
      {
        x: 0,
        y: 0,
      },
      {
        x: 10,
        y: 10,
      },
    ]
    const line2 = [
      {
        x: 0,
        y: 0,
      },
      {
        x: 10,
        y: 10,
      },
    ]
    expect(
      getCrossPointOfLine(line1[0], line1[1], line2[0], line2[1]),
    ).toBeFalsy()
  })
  // no intersection
  test('intersection', () => {
    const line1 = [
      {
        x: 0,
        y: 0,
      },
      {
        x: 10,
        y: 10,
      },
    ]
    const line2 = [
      {
        x: 10,
        y: 0,
      },
      {
        x: 20,
        y: 10,
      },
    ]
    expect(
      getCrossPointOfLine(line1[0], line1[1], line2[0], line2[1]),
    ).toBeFalsy()
  })

  test('in segment', () => {
    const point = {
      x: 0,
      y: 0,
    }
    const line1 = [
      {
        x: -10,
        y: -10,
      },
      {
        x: 10,
        y: 10,
      },
    ]
    const line2 = [
      {
        x: -10,
        y: 10,
      },
      {
        x: 10,
        y: -10,
      },
    ]
    expect(isInSegment(point, line1[0], line1[1])).toBeTruthy()
    expect(isInSegment(point, line1[1], line1[0])).toBeTruthy()
    expect(isInSegment(point, line2[0], line2[1])).toBeTruthy()
    expect(isInSegment(point, line2[1], line2[0])).toBeTruthy()
  })
  test('in segment with floating-point intersection on a sloped edge', () => {
    const start = { x: 350, y: 200 }
    const end = { x: 380, y: 250 }
    const k = (end.y - start.y) / (end.x - start.x)
    const m = (start.x * end.y - end.x * start.y) / (start.x - end.x)
    const point = { x: 360, y: k * 360 + m }

    expect(isInSegment(point, start, end)).toBeTruthy()
  })

  test('in segment when a vertex intersection rounds outside the bounding box', () => {
    const start = { x: 350.1, y: 224.10000000000002 }
    const end = { x: 380.1, y: 274.1 }
    const k = (end.y - start.y) / (end.x - start.x)
    const m = (start.x * end.y - end.x * start.y) / (start.x - end.x)
    const point = { x: 380.1, y: k * 380.1 + m }

    expect(point.y).toBeGreaterThan(end.y)
    expect(isInSegment(point, start, end)).toBeTruthy()
  })

  test('segment intersection stays valid when the computed point rounds just outside an endpoint', () => {
    const horizontalStart = { x: 251, y: 229.6923076923078 }
    const horizontalEnd = { x: 350, y: 229.6923076923078 }
    const verticalStart = { x: 320, y: 300 }
    const verticalEnd = { x: 320, y: 200 }

    const point = getCrossPointOfLine(
      horizontalStart,
      horizontalEnd,
      verticalStart,
      verticalEnd,
    )

    expect(point).toBeTruthy()
    if (!point) return
    expect(point.x).toBeCloseTo(320)
    expect(point.y).toBeCloseTo(229.6923076923078)
  })

  test('in segment on vertical and horizontal segments', () => {
    expect(
      isInSegment({ x: 10, y: 5 }, { x: 10, y: 0 }, { x: 10, y: 10 }),
    ).toBeTruthy()
    expect(
      isInSegment({ x: 5, y: 10 }, { x: 0, y: 10 }, { x: 10, y: 10 }),
    ).toBeTruthy()
  })

  // not in segment
  test('not in segment even when its projection is inside the bounding box', () => {
    const point = {
      x: 0,
      y: 0.01,
    }
    const line = [
      {
        x: -10,
        y: -10,
      },
      {
        x: 10,
        y: 10,
      },
    ]
    expect(isInSegment(point, line[0], line[1])).toBeFalsy()
  })

  test('not in segment', () => {
    const point = {
      x: 10,
      y: 0,
    }
    const line = [
      {
        x: -10,
        y: -10,
      },
      {
        x: 10,
        y: 10,
      },
    ]
    expect(isInSegment(point, line[0], line[1])).toBeFalsy()
  })
})
