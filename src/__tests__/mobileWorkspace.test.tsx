import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import App from '../App'

jest.mock('../components/layout/TopBar',()=>({
  TopBar:({onShowVisualization,onShowPractice}:{onShowVisualization:()=>void;onShowPractice:()=>void})=><><button onClick={onShowVisualization}>Mock visualize</button><button onClick={onShowPractice}>Mock practice</button></>
}))
jest.mock('../components/editor/CodeEditor',()=>({CodeEditor:()=> <div>Editor mock</div>}))
jest.mock('../components/visualization/VisualizationPanel',()=>({VisualizationPanel:()=> <div>Visualizer mock</div>}))
jest.mock('../components/ai-panel/AIPanel',()=>({AIPanel:()=> <div>Assistant mock</div>}))
jest.mock('../components/leetcode/LeetCodePanel',()=>({LeetCodePanel:()=> <div>Practice mock</div>}))
jest.mock('../components/leetcode/LeetCodeDetailPanel',()=>({LeetCodeDetailPanel:()=> <div>Detail mock</div>}))
jest.mock('../components/ErrorBoundary',()=>({ErrorBoundary:({children}:{children:React.ReactNode})=><>{children}</>}))
jest.mock('../store/ideStore',()=>({useIDEStore:()=>({leftPanelWidth:35,rightPanelWidth:25,setLeftPanelWidth:jest.fn(),setRightPanelWidth:jest.fn(),showLeetCodePanel:false})}))
jest.mock('../hooks/usePanelResize',()=>({usePanelResize:()=>({startDrag:()=>()=>{}})}))

describe('responsive workspace navigation',()=>{
  it('keeps all panels mounted and selects a single active phone panel',()=>{
    const { container }=render(<App/>)
    const editor=screen.getByRole('tab',{name:'Code'})
    expect(editor.getAttribute('aria-selected')).toBe('true')
    expect(container.querySelectorAll('.ide-pane')).toHaveLength(3)
    fireEvent.click(screen.getByRole('tab',{name:'Visualize'}))
    expect(screen.getByRole('tab',{name:'Visualize'}).getAttribute('aria-selected')).toBe('true')
    expect(container.querySelectorAll('.ide-pane[data-active="true"]')).toHaveLength(1)
    expect(screen.getByText('Editor mock')).toBeTruthy()
  })
  it('supports arrow keyboard navigation and action buttons',()=>{
    render(<App/>)
    fireEvent.keyDown(screen.getByRole('tab',{name:'Code'}),{key:'ArrowRight'})
    expect(screen.getByRole('tab',{name:'Visualize'}).getAttribute('aria-selected')).toBe('true')
    fireEvent.click(screen.getByRole('button',{name:'Mock practice'}))
    expect(screen.getByRole('tab',{name:'AI / Practice'}).getAttribute('aria-selected')).toBe('true')
    fireEvent.click(screen.getByRole('button',{name:'Mock visualize'}))
    expect(screen.getByRole('tab',{name:'Visualize'}).getAttribute('aria-selected')).toBe('true')
  })
})
