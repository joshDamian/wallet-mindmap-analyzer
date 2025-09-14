// components/mind-map.tsx
'use client'

import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { WalletMindMapData } from '@/lib/types'

interface MindMapProps {
    data: WalletMindMapData
    onTokenClick?: (tokenAddress: string, walletAddress: string) => void
}

export function MindMap({ data, onTokenClick }: MindMapProps) {
    const svgRef = useRef<SVGSVGElement>(null)
    const tooltipRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!svgRef.current || !data) return

        const svg = d3.select(svgRef.current)
        const width = 800
        const height = 500

        // Clear previous content
        svg.selectAll("*").remove()

        // Create tooltip
        const tooltip = d3.select(tooltipRef.current!)
            .style("opacity", 0)
            .style("position", "absolute")
            .style("pointer-events", "none")
            .style("z-index", "1000")

        // Create simulation
        const simulation = d3.forceSimulation()
            .force("link", d3.forceLink().id((d: any) => d.id).distance(120))
            .force("charge", d3.forceManyBody().strength(-400))
            .force("center", d3.forceCenter(width / 2, height / 2))
            .force("collision", d3.forceCollide().radius(50))

        // Prepare data with proper D3 node typing
        const nodes: any[] = [data.center, ...data.nodes]
        const links = data.links

        // Create links
        const link = svg.append("g")
            .selectAll("line")
            .data(links)
            .enter().append("line")
            .attr("class", "link")
            .style("stroke-width", (d: any) => Math.sqrt(d.weight) * 2)
            .style("stroke", "#9ca3af")
            .style("stroke-opacity", 0.8)

        // Create nodes
        const node = svg.append("g")
            .selectAll("g")
            .data(nodes)
            .enter().append("g")
            .style("cursor", (d: any) => {
                if (d.type === "token" && d.clickable !== false) return "pointer"
                return "grab"
            })
            .call(d3.drag<SVGGElement, any>()
                .on("start", (event, d: any) => {
                    if (!event.active) simulation.alphaTarget(0.3).restart()
                    d.fx = d.x
                    d.fy = d.y
                    d3.select(event.currentTarget).style("cursor", "grabbing")
                })
                .on("drag", (event, d: any) => {
                    d.fx = event.x
                    d.fy = event.y
                })
                .on("end", (event, d: any) => {
                    if (!event.active) simulation.alphaTarget(0)
                    d.fx = null
                    d.fy = null
                    const cursor = d.type === "token" && d.clickable !== false ? "pointer" : "grab"
                    d3.select(event.currentTarget).style("cursor", cursor)
                }))

        // Add circles to nodes with better sizing for wallet addresses and tokens
        const circles = node.append("circle")
            .attr("r", (d: any) => {
                if (d.type === "wallet") {
                    // Make wallet nodes larger to accommodate address text with padding
                    return 50
                }
                // Make token nodes much larger to accommodate longer token names and amounts
                return 40 + Math.min((d.transactions || 0) * 0.2, 15)
            })
            .style("fill", (d: any) => d.color || (d.type === "wallet" ? "#6366f1" : "#3b82f6"))
            .style("stroke", (d: any) => d.type === "wallet" ? "#4338ca" : "#1d4ed8")
            .style("stroke-width", (d: any) => d.type === "wallet" ? "3px" : "2px")
            .style("filter", "drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))")

        // Add click indicator for clickable tokens
        node.filter((d: any) => d.type === "token" && d.clickable !== false)
            .append("circle")
            .attr("r", (d: any) => 40 + Math.min((d.transactions || 0) * 0.2, 15) + 8)
            .style("fill", "none")
            .style("stroke", "#fbbf24")
            .style("stroke-width", "2px")
            .style("stroke-dasharray", "5,5")
            .style("opacity", 0)
            .attr("class", "click-indicator")

        // Add text to nodes with better centering
        const text = node.append("text")
            .style("fill", "white")
            .style("font-family", "ui-sans-serif, system-ui, sans-serif")
            .style("font-weight", "600")
            .style("font-size", (d: any) => d.type === "wallet" ? "9px" : "10px")
            .style("text-anchor", "middle")
            .style("pointer-events", "none")

        // Handle multi-line text with proper vertical centering
        text.each(function(d: any) {
            const lines = d.label.split('\\n')
            const element = d3.select(this)
            
            // Calculate vertical offset to center the text block
            const lineHeight = 1.1
            const totalHeight = lines.length * lineHeight
            const yOffset = -(totalHeight - 1) / 2
            
            lines.forEach((line: string, i: number) => {
                // Truncate wallet addresses to fit better in circles
                let displayText = line
                if (d.type === "wallet" && line.startsWith("0x") && line.length > 12) {
                    displayText = line.slice(0, 6) + "..." + line.slice(-4)
                }
                
                element.append('tspan')
                    .attr('x', 0)
                    .attr('dy', i === 0 ? `${yOffset}em` : `${lineHeight}em`)
                    .style('dominant-baseline', 'middle')
                    .text(displayText)
            })
        })

        // Add hover and click effects
        node
            .on("mouseover", (event, d: any) => {
                // Scale up the node
                d3.select(event.currentTarget)
                    .select("circle")
                    .transition()
                    .duration(200)
                    .attr("r", (d: any) => {
                        const baseRadius = d.type === "wallet" ? 50 : 40 + Math.min((d.transactions || 0) * 0.2, 15)
                        return baseRadius * 1.2
                    })

                // Show click indicator for clickable tokens
                if (d.type === "token" && d.clickable !== false) {
                    d3.select(event.currentTarget)
                        .select(".click-indicator")
                        .transition()
                        .duration(200)
                        .style("opacity", 0.6)
                }

                // Show tooltip
                tooltip.style("opacity", 1)
                if (d.type === "token") {
                    const clickText = d.clickable !== false ? '<div class="text-yellow-300 text-xs mt-2">🖱️ Click to view transaction journey</div>' : ''
                    tooltip.html(`
            <div class="bg-gray-900 text-white p-3 rounded-lg shadow-lg text-sm">
              <div class="font-semibold text-lg">${d.id.toUpperCase()}</div>
              <div class="mt-1">Transactions: <span class="font-medium">${d.transactions}</span></div>
              <div>Volume: <span class="font-medium">$${d.volume}</span></div>
              ${clickText}
            </div>
          `)
                } else {
                    tooltip.html(`
            <div class="bg-gray-900 text-white p-3 rounded-lg shadow-lg text-sm">
              <div class="font-semibold">Wallet</div>
              <div class="text-xs mt-1 font-mono">${d.address}</div>
            </div>
          `)
                }
                tooltip
                    .style("left", (event.pageX + 10) + "px")
                    .style("top", (event.pageY - 10) + "px")
            })
            .on("mousemove", (event) => {
                tooltip
                    .style("left", (event.pageX + 10) + "px")
                    .style("top", (event.pageY - 10) + "px")
            })
            .on("mouseout", (event, d: any) => {
                // Scale back down
                d3.select(event.currentTarget)
                    .select("circle")
                    .transition()
                    .duration(200)
                    .attr("r", (d: any) => d.type === "wallet" ? 50 : 40 + Math.min((d.transactions || 0) * 0.2, 15))

                // Hide click indicator
                d3.select(event.currentTarget)
                    .select(".click-indicator")
                    .transition()
                    .duration(200)
                    .style("opacity", 0)

                tooltip.style("opacity", 0)
            })
            .on("click", (event, d: any) => {
                if (d.type === "token" && d.clickable !== false && onTokenClick) {
                    // Prevent drag behavior on click
                    event.stopPropagation()

                    // Visual feedback
                    d3.select(event.currentTarget)
                        .select("circle")
                        .transition()
                        .duration(100)
                        .attr("r", (d: any) => {
                            const baseRadius = 40 + Math.min((d.transactions || 0) * 0.2, 15)
                            return baseRadius * 0.9
                        })
                        .transition()
                        .duration(100)
                        .attr("r", (d: any) => 40 + Math.min((d.transactions || 0) * 0.2, 15))

                    onTokenClick(d.id.toUpperCase(), data.center.address)
                }
            })

        simulation
            .nodes(nodes)
            .on("tick", () => {
                link
                    .attr("x1", (d: any) => d.source.x)
                    .attr("y1", (d: any) => d.source.y)
                    .attr("x2", (d: any) => d.target.x)
                    .attr("y2", (d: any) => d.target.y)

                node.attr("transform", (d: any) => `translate(${d.x},${d.y})`)
            })

        simulation.force<d3.ForceLink<any, any>>("link")!.links(links)

        // Cleanup
        return () => {
            simulation.stop()
        }
    }, [data, onTokenClick])

    return (
        <div className="glass-card rounded-2xl p-6">
            <div className="text-center mb-6">
                <h3 className="text-xl font-semibold text-gray-800">
                    Token Activity Overview
                </h3>
                <p className="text-sm text-gray-600 mt-1 font-mono">
                    {data.center.address}
                </p>
            </div>
            <div className="flex justify-center relative">
                <svg
                    ref={svgRef}
                    width="800"
                    height="500"
                    className="border border-gray-200 rounded-lg bg-white shadow-inner"
                />
                <div ref={tooltipRef} className="tooltip" />
            </div>
            <div className="mt-4 text-center text-sm text-gray-500">
                💡 Drag nodes to explore • Hover for details • Click tokens for journey view
            </div>
        </div>
    )
}