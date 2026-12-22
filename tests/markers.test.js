import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MergedIcon, ProvisionalPill } from 'src/entries/markers'

const render = (element) => {
  const node = document.createElement('div')
  node.innerHTML = renderToStaticMarkup(element)
  return node.firstElementChild
}

describe('MergedIcon', () => {
  it('is a labelled 14px image in the link teal by default', () => {
    const svg = render(<MergedIcon />)
    expect(svg.tagName.toLowerCase()).toBe('svg')
    expect(svg.getAttribute('role')).toBe('img')
    expect(svg.getAttribute('aria-label')).toBe('Merged from an additional source')
    expect(svg.querySelector('title').textContent).toBe('Merged from an additional source')
    expect(svg.getAttribute('width')).toBe('14')
    expect(svg.getAttribute('height')).toBe('14')
    expect(svg.querySelector('rect').getAttribute('fill')).toBe('#1d7ea9')
  })

  it('takes the colour of the host', () => {
    const svg = render(<MergedIcon color="#0958d9" />)
    expect(svg.querySelector('rect').getAttribute('fill')).toBe('#0958d9')
  })
})

describe('ProvisionalPill', () => {
  it('has the height, corners and colour of the merged icon', () => {
    const pill = render(<ProvisionalPill />)
    expect(pill.textContent).toBe('prov.')
    expect(pill.getAttribute('title')).toBe('Provisionally accepted')
    expect(pill.style.height).toBe('14px')
    expect(pill.style.backgroundColor).toBe('rgb(29, 126, 169)')
    const rect = render(<MergedIcon />).querySelector('rect')
    expect(parseFloat(pill.style.borderRadius)).toBeCloseTo((rect.getAttribute('rx') / 24) * 14, 1)
  })

  it('takes the colour of the host', () => {
    expect(render(<ProvisionalPill color="#0958d9" />).style.backgroundColor).toBe('rgb(9, 88, 217)')
  })
})
