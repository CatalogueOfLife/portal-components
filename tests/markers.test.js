import { describe, it, expect, afterEach, vi } from 'vitest'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { MergedIcon, MergedToggle, ProvisionalPill } from 'src/entries/markers'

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

describe('MergedToggle', () => {
  let node
  let root
  const mount = (element) => {
    node = document.createElement('div')
    document.body.appendChild(node)
    root = createRoot(node)
    act(() => { root.render(element) })
    return node.querySelector('.col-merged-toggle')
  }
  afterEach(() => {
    if (root) act(() => { root.unmount() })
    if (node) node.remove()
    root = node = null
  })

  it('is one switch named by its text, with the icon as decoration', () => {
    const toggle = render(<MergedToggle checked onChange={() => {}} />)
    expect(toggle.tagName).toBe('BUTTON')
    expect(toggle.getAttribute('type')).toBe('button')
    expect(toggle.getAttribute('role')).toBe('switch')
    expect(toggle.textContent.trim()).toBe('Include merged sources')
    expect(toggle.querySelectorAll('svg')).toHaveLength(1)
    expect(toggle.querySelector('svg').getAttribute('aria-hidden')).toBe('true')
  })

  it('fills the box when on and only outlines it in grey when off', () => {
    const on = render(<MergedToggle checked color="#0958d9" onChange={() => {}} />)
    expect(on.getAttribute('aria-checked')).toBe('true')
    expect(on.querySelector('rect').getAttribute('fill')).toBe('#0958d9')
    expect(on.querySelector('path').getAttribute('stroke')).toBe('#fff')

    const off = render(<MergedToggle checked={false} color="#0958d9" onChange={() => {}} />)
    expect(off.getAttribute('aria-checked')).toBe('false')
    expect(off.querySelector('rect').getAttribute('fill')).toBe('#fff')
    expect(off.querySelector('rect').getAttribute('stroke')).toBe(off.querySelector('path').getAttribute('stroke'))
    expect(off.innerHTML).not.toContain('#0958d9')
  })

  it('reports the new state when clicked, on the text or the icon', () => {
    const onChange = vi.fn()
    const toggle = mount(<MergedToggle checked onChange={onChange} />)
    act(() => { toggle.click() })
    expect(onChange).toHaveBeenLastCalledWith(false)
    act(() => { root.render(<MergedToggle checked={false} onChange={onChange} />) })
    act(() => { toggle.querySelector('svg').dispatchEvent(new MouseEvent('click', { bubbles: true })) })
    expect(onChange).toHaveBeenLastCalledWith(true)
  })
})
