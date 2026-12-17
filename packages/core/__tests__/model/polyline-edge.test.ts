import { LogicFlow, PolylineEdgeModel, SegmentDirection } from '../../src'

const createLogicFlow = () => {
  const container = document.createElement('div')
  document.body.appendChild(container)
  return new LogicFlow({
    container,
    width: 800,
    height: 400,
  })
}

describe('PolylineEdgeModel polygon intersections while dragging', () => {
  test.each([10, -10])(
    'keeps the endpoint on the first outer edge of a diamond when dragging horizontally by %s',
    (deltaX) => {
      const lf = createLogicFlow()
      lf.render({
        nodes: [
          { id: 'circle', type: 'circle', x: 350, y: 100 },
          { id: 'diamond', type: 'diamond', x: 350, y: 250 },
        ],
        edges: [
          {
            id: 'circle-diamond-edge',
            type: 'polyline',
            sourceNodeId: 'circle',
            targetNodeId: 'diamond',
            sourceAnchorId: 'circle_2',
            targetAnchorId: 'diamond_0',
            startPoint: { x: 350, y: 150 },
            endPoint: { x: 350, y: 200 },
            pointsList: [
              { x: 350, y: 150 },
              { x: 350, y: 200 },
            ],
          },
        ],
      })

      const edge = lf.getEdgeModelById(
        'circle-diamond-edge',
      ) as PolylineEdgeModel
      edge.dragAppendStart()
      edge.dragAppend(
        {
          start: { x: 350, y: 150 },
          end: { x: 350, y: 200 },
          startIndex: 0,
          endIndex: 1,
          direction: SegmentDirection.VERTICAL,
          draggable: true,
        },
        { x: deltaX, y: 0 },
      )
      edge.dragAppendEnd()

      expect(edge.endPoint.x).toBeCloseTo(350 + deltaX)
      expect(edge.endPoint.y).toBeCloseTo(216.66666666666663)
    },
  )
})

describe('PolylineEdgeModel fractional-coordinate intersections', () => {
  test.each([30, -30])(
    'keeps the endpoint on the diamond when dragging by %s onto its bounding-box corner',
    (deltaX) => {
      const lf = createLogicFlow()
      lf.render({
        nodes: [
          {
            id: 'fractional-circle',
            type: 'circle',
            x: 350.1,
            y: 86.1,
          },
          {
            id: 'fractional-diamond',
            type: 'diamond',
            x: 350.1,
            y: 274.1,
          },
        ],
        edges: [
          {
            id: 'fractional-edge',
            type: 'polyline',
            sourceNodeId: 'fractional-circle',
            targetNodeId: 'fractional-diamond',
            sourceAnchorId: 'fractional-circle_2',
            targetAnchorId: 'fractional-diamond_0',
            startPoint: { x: 350.1, y: 136.1 },
            endPoint: { x: 350.1, y: 224.10000000000002 },
            pointsList: [
              { x: 350.1, y: 136.1 },
              { x: 350.1, y: 224.10000000000002 },
            ],
          },
        ],
      })

      const edge = lf.getEdgeModelById('fractional-edge') as PolylineEdgeModel
      edge.dragAppendStart()
      edge.dragAppend(
        {
          start: { x: 350.1, y: 136.1 },
          end: { x: 350.1, y: 224.10000000000002 },
          startIndex: 0,
          endIndex: 1,
          direction: SegmentDirection.VERTICAL,
          draggable: true,
        },
        { x: deltaX, y: 0 },
      )
      edge.dragAppendEnd()

      expect(edge.endPoint.x).toBeCloseTo(350.1 + deltaX)
      expect(edge.endPoint.y).toBeCloseTo(274.1)
    },
  )
})

describe('PolylineEdgeModel zoomed slow drag intersections', () => {
  test('keeps the arrow outside the diamond when a zoomed drag enters its bounding box', () => {
    const lf = createLogicFlow()
    lf.zoom(true)

    lf.render({
      nodes: [
        { id: 'circle', type: 'circle', x: 350, y: 100 },
        { id: 'diamond', type: 'diamond', x: 350, y: 250 },
      ],
      edges: [
        {
          id: 'circle-diamond-edge',
          type: 'polyline',
          sourceNodeId: 'circle',
          targetNodeId: 'diamond',
          sourceAnchorId: 'circle_2',
          targetAnchorId: 'diamond_0',
          startPoint: { x: 300, y: 100 },
          endPoint: { x: 350, y: 300 },
          pointsList: [
            { x: 300, y: 100 },
            { x: 251, y: 100 },
            { x: 251, y: 347 },
            { x: 350, y: 347 },
            { x: 350, y: 300 },
          ],
        },
      ],
    })

    const edge = lf.getEdgeModelById('circle-diamond-edge') as PolylineEdgeModel
    edge.dragAppendStart()
    edge.dragAppend(
      {
        start: { x: 251, y: 347 },
        end: { x: 350, y: 347 },
        startIndex: 2,
        endIndex: 3,
        direction: SegmentDirection.HORIZONTAL,
        draggable: true,
      },
      { x: 0, y: 229.6923076923078 - 347 },
    )
    edge.dragAppendEnd()

    expect(edge.endPoint.x).toBeCloseTo(332.1846153846154)
    expect(edge.endPoint.y).toBeCloseTo(229.6923076923078)
    // 端点落在菱形的左上斜边上，而不是被留在底部锚点
    expect(
      Math.abs(edge.endPoint.x - 350) / 30 +
        Math.abs(edge.endPoint.y - 250) / 50,
    ).toBeCloseTo(1)
  })
})

describe('PolylineEdgeModel rounded rectangle intersections', () => {
  test('keeps the endpoint finite when the terminal segment enters a straight-side region', () => {
    const lf = createLogicFlow()
    const radius = 24
    const initialY = 148
    const cornerCenter = { x: 564, y: 164 }
    const initialX =
      cornerCenter.x - Math.sqrt(radius ** 2 - (initialY - cornerCenter.y) ** 2)

    lf.render({
      nodes: [
        {
          id: 'rounded-source',
          type: 'rect',
          x: 190,
          y: 420,
          properties: { width: 120, height: 80 },
        },
        {
          id: 'rounded-target',
          type: 'rect',
          x: 650,
          y: 220,
          properties: {
            width: 220,
            height: 160,
            style: { radius },
          },
        },
      ],
      edges: [
        {
          id: 'rounded-rect-edge',
          type: 'polyline',
          sourceNodeId: 'rounded-source',
          targetNodeId: 'rounded-target',
          sourceAnchorId: 'rounded-source_1',
          targetAnchorId: 'rounded-target_3',
          startPoint: { x: 250, y: 420 },
          endPoint: { x: initialX, y: initialY },
          pointsList: [
            { x: 250, y: 420 },
            { x: 420, y: 420 },
            { x: 420, y: initialY },
            { x: initialX, y: initialY },
          ],
        },
      ],
    })

    const edge = lf.getEdgeModelById('rounded-rect-edge') as PolylineEdgeModel
    edge.dragAppendStart()
    edge.dragAppend(
      {
        start: { x: 420, y: initialY },
        end: { x: initialX, y: initialY },
        startIndex: 2,
        endIndex: 3,
        direction: SegmentDirection.HORIZONTAL,
        draggable: true,
      },
      { x: 0, y: 50 },
    )

    expect(edge.points).not.toContain('NaN')
    expect(edge.points).toContain('540,198')

    edge.dragAppendEnd()

    expect(edge.endPoint).toEqual({ x: 540, y: 198 })
    expect(
      edge.pointsList.every(
        ({ x, y }) => Number.isFinite(x) && Number.isFinite(y),
      ),
    ).toBe(true)
  })

  test('does not replace an endpoint with a non-finite shape intersection', () => {
    const lf = createLogicFlow()
    lf.render({
      nodes: [
        { id: 'guard-source', type: 'rect', x: 100, y: 220 },
        {
          id: 'guard-target',
          type: 'circle',
          x: 500,
          y: 100,
          properties: { r: 50 },
        },
      ],
      edges: [
        {
          id: 'guard-edge',
          type: 'polyline',
          sourceNodeId: 'guard-source',
          targetNodeId: 'guard-target',
          startPoint: { x: 150, y: 220 },
          endPoint: { x: 450, y: 220 },
          pointsList: [
            { x: 150, y: 220 },
            { x: 450, y: 220 },
          ],
        },
      ],
    })

    const edge = lf.getEdgeModelById('guard-edge') as PolylineEdgeModel
    const points = edge.updateCrossPoints([
      { x: 150, y: 220 },
      { x: 450, y: 220 },
    ])

    expect(points[points.length - 1]).toEqual({ x: 450, y: 220 })
  })
})
