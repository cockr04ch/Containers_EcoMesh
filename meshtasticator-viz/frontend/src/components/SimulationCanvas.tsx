import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import type { SimResult } from '../types'

interface Props {
  result: SimResult
}

interface SimNodeExt extends d3.SimulationNodeDatum {
  id: number
  x: number
  y: number
  label: string
  reachable: Set<number>
}

interface SimLink extends d3.SimulationLinkDatum<SimNodeExt> {
  connected: boolean
}

export default function SimulationCanvas({ result }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!svgRef.current || !result) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const { width, height } = svgRef.current.getBoundingClientRect()

    const nodesExt: SimNodeExt[] = result.nodes.map(n => ({
      id: n.id,
      x: n.x / 100,
      y: n.y / 100,
      label: `N${n.id}`,
      reachable: new Set(n.reachable_ids),
    }))

    const links: SimLink[] = []
    const connected = new Set<string>()
    for (const n of result.nodes) {
      for (const r of n.reachable_ids) {
        const key = Math.min(n.id, r) + '-' + Math.max(n.id, r)
        if (!connected.has(key)) {
          connected.add(key)
          links.push({ source: n.id, target: r, connected: true })
        }
      }
    }

    const simulation = d3.forceSimulation(nodesExt)
      .force('link', d3.forceLink(links).id(d => (d as SimNodeExt).id).distance(80))
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide(20))

    const defs = svg.append('defs')
    const marker = defs.append('marker')
      .attr('id', 'arrow')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 20)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
    marker.append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#4b5563')

    const linkGroup = svg.append('g')
    const linkElements = linkGroup.selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', d => d.connected ? '#4b5563' : '#1f2937')
      .attr('stroke-width', d => d.connected ? 1.5 : 1)
      .attr('stroke-opacity', d => d.connected ? 0.6 : 0.15)
      .attr('marker-end', d => d.connected ? 'url(#arrow)' : 'none')

    const nodeGroup = svg.append('g')
    const nodeElements = nodeGroup.selectAll('g')
      .data(nodesExt)
      .join('g')
      .style('cursor', 'pointer')

    nodeElements.append('circle')
      .attr('r', 8)
      .attr('fill', d => d.reachable.size > 5 ? '#3b82f6'
                     : d.reachable.size > 2 ? '#22c55e'
                     : '#f97316')
      .attr('stroke', '#1f2937')
      .attr('stroke-width', 2)

    nodeElements.append('text')
      .text(d => d.label)
      .attr('dy', -14)
      .attr('text-anchor', 'middle')
      .attr('fill', '#9ca3af')
      .attr('font-size', '11px')

    nodeElements.append('title')
      .text(d => `Node ${d.id}\nReachable: ${d.reachable.size}\nPosition: (${result.nodes.find(n => n.id === d.id)?.x}, ${result.nodes.find(n => n.id === d.id)?.y})`)

    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 5])
      .on('zoom', (event) => {
        linkGroup.attr('transform', event.transform)
        nodeGroup.attr('transform', event.transform)
      })

    svg.call(zoom)

    const drag = d3.drag<SVGGElement, SimNodeExt>()
      .on('start', (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart()
        d.fx = d.x
        d.fy = d.y
      })
      .on('drag', (event, d) => {
        d.fx = event.x
        d.fy = event.y
      })
      .on('end', (event, d) => {
        if (!event.active) simulation.alphaTarget(0)
        d.fx = null
        d.fy = null
      })

    nodeElements.call(drag as any)

    const container = svgRef.current.parentElement!
    const tooltip = d3.select(container)
      .append('div')
      .attr('class', 'absolute pointer-events-none bg-gray-900 border border-gray-700 rounded px-3 py-2 text-xs text-gray-200 opacity-0 transition-opacity')
      .style('z-index', '10')

    nodeElements.on('mouseenter', function (event, d) {
      const nodeData = result.nodes.find(n => n.id === d.id)
      if (!nodeData) return
      const rect = container.getBoundingClientRect()
      tooltip
        .html(`Node ${d.id}<br>Role: ${nodeData.role}<br>Position: ${nodeData.x}, ${nodeData.y}<br>Reachable: ${nodeData.reachable_ids.length} nodes`)
        .style('opacity', '1')
        .style('left', (event.pageX - rect.left + 12) + 'px')
        .style('top', (event.pageY - rect.top - 10) + 'px')
    }).on('mousemove', function (event) {
      const rect = container.getBoundingClientRect()
      tooltip
        .style('left', (event.pageX - rect.left + 12) + 'px')
        .style('top', (event.pageY - rect.top - 10) + 'px')
    }).on('mouseleave', function () {
      tooltip.style('opacity', '0')
    })

    simulation.on('tick', () => {
      nodeElements.attr('transform', d => `translate(${d.x},${d.y})`)
      linkElements
        .attr('x1', d => (d.source as SimNodeExt).x)
        .attr('y1', d => (d.source as SimNodeExt).y)
        .attr('x2', d => (d.target as SimNodeExt).x)
        .attr('y2', d => (d.target as SimNodeExt).y)
    })

    return () => {
      simulation.stop()
      tooltip.remove()
    }
  }, [result])

  return (
    <div className="relative w-full h-full">
      <svg ref={svgRef} className="w-full h-full" />
    </div>
  )
}
