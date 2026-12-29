import { useRef, useState, type KeyboardEvent } from 'react'
import { TopBar } from './components/layout/TopBar'
import { CodeEditor } from './components/editor/CodeEditor'
import { VisualizationPanel } from './components/visualization/VisualizationPanel'
import { AIPanel } from './components/ai-panel/AIPanel'
import { LeetCodePanel } from './components/leetcode/LeetCodePanel'
import { LeetCodeDetailPanel } from './components/leetcode/LeetCodeDetailPanel'
import { ErrorBoundary } from './components/ErrorBoundary'
import { useIDEStore } from './store/ideStore'
import { usePanelResize } from './hooks/usePanelResize'

const mobilePanels = ['editor', 'visualization', 'assistant'] as const
type MobilePanel = typeof mobilePanels[number]

export default function App() {
  const { leftPanelWidth, rightPanelWidth, setLeftPanelWidth, setRightPanelWidth, activeLeetCodeProblem, showLeetCodePanel } = useIDEStore()
  const containerRef = useRef<HTMLDivElement>(null)
  const [mobilePanel,setMobilePanel]=useState<MobilePanel>('editor')
  const mobileTabsRef=useRef<HTMLDivElement>(null)

  // Use custom hook for panel resizing - handles cleanup automatically
  const { startDrag } = usePanelResize(
    containerRef,
    setLeftPanelWidth,
    setRightPanelWidth,
    {
      minLeftWidth: 20,
      maxLeftWidth: 55,
      minRightWidth: 18,
      maxRightWidth: 45,
    }
  )

  const centerWidth = Math.max(100 - leftPanelWidth - rightPanelWidth, 20)

  const labels: Record<MobilePanel,string> = {editor:'Code', visualization:'Visualize', assistant:showLeetCodePanel?'Practice':'AI / Practice'}
  const panelWeight = (width:number) => ({ flex: `${width} 1 0%`, minWidth: 0 })
  const handleTabKey = (event: KeyboardEvent<HTMLButtonElement>,panel:MobilePanel) => {
    const index=mobilePanels.indexOf(panel)
    let next:MobilePanel
    if(event.key==='ArrowRight') next=mobilePanels[(index+1)%mobilePanels.length]
    else if(event.key==='ArrowLeft') next=mobilePanels[(index+mobilePanels.length-1)%mobilePanels.length]
    else if(event.key==='Home') next=mobilePanels[0]
    else if(event.key==='End') next=mobilePanels[mobilePanels.length-1]
    else return
    event.preventDefault()
    setMobilePanel(next)
    mobileTabsRef.current?.querySelector<HTMLButtonElement>('[data-panel="'+next+'"]')?.focus()
  }

  return (
    <div className="ide-app flex flex-col h-screen bg-bg-primary text-text-primary font-body">
      <TopBar onShowVisualization={()=>setMobilePanel('visualization')} onShowPractice={()=>setMobilePanel('assistant')}/>
      <div ref={mobileTabsRef} className="ide-mobile-tabs" role="tablist" aria-label="IDE workspace">
        {mobilePanels.map(panel=><button key={panel} type="button" role="tab" id={'workspace-tab-'+panel} data-panel={panel} aria-selected={mobilePanel===panel} aria-controls={'workspace-panel-'+panel} tabIndex={mobilePanel===panel?0:-1} onClick={()=>setMobilePanel(panel)} onKeyDown={event=>handleTabKey(event,panel)}>{labels[panel]}</button>)}
      </div>

      <div
        ref={containerRef}
        className="ide-workspace flex flex-1 overflow-hidden"
        style={{ minHeight: 0 }}
      >
        {/* Left: Code Editor */}
        <div style={panelWeight(leftPanelWidth)} className="ide-pane flex flex-col" id="workspace-panel-editor" role="tabpanel" aria-labelledby="workspace-tab-editor" data-active={mobilePanel==='editor'}>
          <ErrorBoundary componentName="Code Editor">
            <CodeEditor />
          </ErrorBoundary>
        </div>

        {/* Left resizer */}
        <div
          className="ide-resizer flex-shrink-0 flex items-center justify-center cursor-col-resize group relative bg-bg-secondary border-l border-r border-border-subtle"
          style={{ width: 5 }}
          onMouseDown={startDrag(true)}
        >
          <div className="absolute inset-y-0 left-0 right-0 group-hover:bg-accent-cyan/10 transition-colors" />
          <div className="w-0.5 h-12 rounded-full bg-border group-hover:bg-accent-cyan/50 transition-colors" />
        </div>

        {/* Center: Visualization */}
        <div style={panelWeight(centerWidth)} className="ide-pane flex flex-col" id="workspace-panel-visualization" role="tabpanel" aria-labelledby="workspace-tab-visualization" data-active={mobilePanel==='visualization'}>
          <ErrorBoundary componentName="Visualization Panel">
            <VisualizationPanel />
          </ErrorBoundary>
        </div>

        {/* Right resizer */}
        <div
          className="ide-resizer flex-shrink-0 flex items-center justify-center cursor-col-resize group relative bg-bg-secondary border-l border-r border-border-subtle"
          style={{ width: 5 }}
          onMouseDown={startDrag(false)}
        >
          <div className="absolute inset-y-0 left-0 right-0 group-hover:bg-accent-purple/10 transition-colors" />
          <div className="w-0.5 h-12 rounded-full bg-border group-hover:bg-accent-purple/50 transition-colors" />
        </div>

        {/* Right: AI Panel */}
        <div style={panelWeight(rightPanelWidth)} className="ide-pane flex flex-col" id="workspace-panel-assistant" role="tabpanel" aria-labelledby="workspace-tab-assistant" data-active={mobilePanel==='assistant'}>
          <ErrorBoundary componentName={showLeetCodePanel ? (activeLeetCodeProblem ? "LeetCode Detail Panel" : "LeetCode Panel") : "AI Panel"}>
            {showLeetCodePanel ? (
              activeLeetCodeProblem ? <LeetCodeDetailPanel /> : <LeetCodePanel />
            ) : (
              <AIPanel />
            )}
          </ErrorBoundary>
        </div>
      </div>
    </div>
  )
}
