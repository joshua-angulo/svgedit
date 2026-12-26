import SvgCanvas from '../../packages/svgcanvas/svgcanvas.js'

// A point is a sub-path with only its start, such as "M 5,5 z". Round line ends draw it as a dot.
describe('nodes of a path with a point', function () {
  let svgCanvas

  beforeEach(() => {
    document.body.innerHTML = `<div id="svg_editor">
      <div id="workarea"><div id="svgcanvas" style="visibility: hidden"></div></div>
      <div id="tools_left"></div>
    </div>`
    svgCanvas = new SvgCanvas(
      document.getElementById('svgcanvas'), {
        canvas_expansion: 3,
        dimensions: [640, 480],
        initFill: { color: 'FF0000', opacity: 1 },
        initStroke: { width: 5, color: '000000', opacity: 1 },
        initOpacity: 1,
        imgPath: '../editor/images',
        langPath: 'locale/',
        extPath: 'extensions/',
        extensions: [],
        initTool: 'select',
        wireframe: false
      }
    )
  })

  const edit = (d) => {
    svgCanvas.setSvgString(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480">
      <g class="layer"><title>Layer 1</title><path id="shape" d="${d}" stroke="#000" stroke-linecap="round"/></g>
    </svg>`)
    const path = svgCanvas.getElement('shape')
    svgCanvas.pathActions.toEditMode(path)
    return path
  }

  it.each([
    ['after a line', 'M 0 0 L 10 0 M 50 50 z', [1]],
    ['before a line', 'M 50 50 z M 0 0 L 10 0', [2]],
    ['and nothing else', 'M 50 50 z', []]
  ])('edits a path with a point %s', function (_, d, selected) {
    edit(d)
    expect(svgCanvas.getCurrentMode()).toBe('pathedit')
    expect(svgCanvas.getPathObj().selected_pts).toEqual(selected)
  })

  it('deletes a node after a point, and undoes it', function () {
    const path = edit('M 50 50 z M 0 0 L 10 0 L 20 10 L 30 0')
    svgCanvas.getPathObj().selectPt(3)
    svgCanvas.pathActions.deletePathNode()
    expect(path.getAttribute('d')).toMatch(/M 0 0 L 20 10 L 30 0$/)
    svgCanvas.undoMgr.undo()
    expect(path.getAttribute('d').match(/[a-z]|\d+/gi).join(' ')).toBe('M 50 50 z M 0 0 L 10 0 L 20 10 L 30 0')
  })
})
