'use client'

import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { TokenJourneyData, TokenTransaction } from '@/lib/types'

interface TokenJourneyProps {
    data: TokenJourneyData
    onBack: () => void
}

export function TokenJourney({ data, onBack }: TokenJourneyProps) {
    const svgRef = useRef<SVGSVGElement>(null)
    const tooltipRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!svgRef.current || !data) return

        const svg = d3.select(svgRef.current)
        const containerWidth = 900
        const height = 400
        const margin = { top: 40, right: 60, bottom: 60, left: 60 }

        svg.selectAll("*").remove()

        // Parse dates and sort transactions first
        const transactions = data.transactions
            .map(tx => ({
                ...tx,
                parsedDate: new Date(tx.timestamp)
            }))
            .sort((a, b) => a.parsedDate.getTime() - b.parsedDate.getTime())
        
        // Calculate dynamic width based on number of transactions
        const minNodeSpacing = 150
        const minWidth = containerWidth - margin.left - margin.right
        const calculatedWidth = Math.max(minWidth, (transactions.length - 1) * minNodeSpacing)
        const innerWidth = calculatedWidth
        const innerHeight = height - margin.top - margin.bottom
        
        // Set SVG width to accommodate all transactions
        svg.attr("width", calculatedWidth + margin.left + margin.right)

        // Create tooltip
        const tooltip = d3.select(tooltipRef.current!)
            .style("opacity", 0)
            .style("position", "absolute")
            .style("pointer-events", "none")
            .style("z-index", "9999")
            .style("background", "transparent")

        // Define gradients and markers first
        const defs = svg.append("defs")
        
        // Add gradient definitions for more exciting visuals
        defs.append("radialGradient")
            .attr("id", "sentGradient")
            .selectAll("stop")
            .data([
                {offset: "0%", color: "#f87171"},
                {offset: "100%", color: "#ef4444"}
            ])
            .enter().append("stop")
            .attr("offset", d => d.offset)
            .attr("stop-color", d => d.color)

        defs.append("radialGradient")
            .attr("id", "receivedGradient")
            .selectAll("stop")
            .data([
                {offset: "0%", color: "#4ade80"},
                {offset: "100%", color: "#22c55e"}
            ])
            .enter().append("stop")
            .attr("offset", d => d.offset)
            .attr("stop-color", d => d.color)

        // Define arrow marker
        defs.append("marker")
            .attr("id", "arrowhead")
            .attr("viewBox", "0 -5 10 10")
            .attr("refX", 8)
            .attr("refY", 0)
            .attr("markerWidth", 6)
            .attr("markerHeight", 6)
            .attr("orient", "auto")
            .append("path")
            .attr("d", "M0,-5L10,0L0,5")
            .attr("fill", "#9ca3af")

        // Create main group
        const g = svg.append("g")
            .attr("transform", `translate(${margin.left},${margin.top})`)

        // Create scales - all transactions on same horizontal line
        const xScale = d3.scaleLinear()
            .domain([0, transactions.length - 1])
            .range([0, innerWidth])

        const yCenter = innerHeight / 2

        // Create transaction nodes
        const nodes = g.selectAll(".transaction-node")
            .data(transactions)
            .enter().append("g")
            .attr("class", "transaction-node")
            .attr("transform", (d, i) => `translate(${xScale(i)}, ${yCenter})`)

        // Add outer glow circles
        nodes.append("circle")
            .attr("r", d => Math.max(12, Math.min(25, d.amount * 2.5)))
            .attr("fill", "none")
            .attr("stroke", d => d.type === 'sent' ? '#fca5a5' : '#86efac')
            .attr("stroke-width", 1)
            .attr("opacity", 0.3)

        // Add main circles for transactions with gradients
        nodes.append("circle")
            .attr("r", d => Math.max(10, Math.min(18, d.amount * 2)))
            .attr("fill", d => d.type === 'sent' ? 'url(#sentGradient)' : 'url(#receivedGradient)')
            .attr("stroke", "white")
            .attr("stroke-width", 3)
            .style("cursor", "pointer")
            .style("filter", "drop-shadow(0 3px 6px rgba(0,0,0,0.15))")

        // Add inner highlight circles
        nodes.append("circle")
            .attr("r", d => Math.max(4, Math.min(8, d.amount)))
            .attr("fill", "white")
            .attr("opacity", 0.6)
            .attr("transform", "translate(-2,-2)")
            .style("pointer-events", "none")

        // Add amount labels (all above the nodes for consistency)
        nodes.append("text")
            .attr("dy", -30)
            .attr("text-anchor", "middle")
            .style("font-size", "12px")
            .style("font-weight", "600")
            .style("fill", d => d.type === 'sent' ? '#ef4444' : '#22c55e')
            .text(d => `${d.type === 'sent' ? '' : '+'}${d.amount} ${data.tokenSymbol}`)

        // Add connecting arrows between transactions
        for (let i = 0; i < transactions.length - 1; i++) {
            const x1 = xScale(i) + 20
            const x2 = xScale(i + 1) - 20
            
            // Arrow line with gradient
            g.append("line")
                .attr("x1", x1)
                .attr("x2", x2)
                .attr("y1", yCenter)
                .attr("y2", yCenter)
                .attr("stroke", "#6366f1")
                .attr("stroke-width", 3)
                .attr("opacity", 0.7)
                .attr("marker-end", "url(#arrowhead)")
        }

        // Add interactive hover and click events
        nodes
            .style("cursor", "pointer")
            .on("mouseover", function(event, d: any) {
                
                // Highlight the node
                d3.select(this)
                    .selectAll("circle")
                    .filter(function() { return d3.select(this).attr("stroke") === "white"; })
                    .transition()
                    .duration(200)
                    .attr("r", Math.max(15, Math.min(24, parseFloat(d.amount) * 2.5)))
                    .style("filter", "drop-shadow(0 6px 12px rgba(0,0,0,0.25))")

                // Show tooltip with inline styles (more reliable)
                tooltip
                    .style("opacity", 1)
                    .style("visibility", "visible")
                    .style("display", "block")
                    .style("left", (event.pageX + 15) + "px")
                    .style("top", (event.pageY - 10) + "px")
                    .html(`
                        <div style="
                            background: #1f2937;
                            color: white;
                            padding: 16px;
                            border-radius: 12px;
                            box-shadow: 0 20px 25px rgba(0,0,0,0.5);
                            font-size: 13px;
                            max-width: 300px;
                            border: 1px solid #374151;
                            font-family: system-ui, -apple-system, sans-serif;
                        ">
                            <div style="display: flex; align-items: center; margin-bottom: 12px;">
                                <div style="
                                    width: 12px;
                                    height: 12px;
                                    border-radius: 50%;
                                    background-color: ${d.type === 'sent' ? '#ef4444' : '#22c55e'};
                                    margin-right: 8px;
                                "></div>
                                <span style="font-weight: 600; text-transform: capitalize;">
                                    ${d.type} ${data.tokenSymbol}
                                </span>
                            </div>
                            <div style="line-height: 1.6;">
                                <div style="margin-bottom: 8px;">
                                    <span style="color: #9ca3af;">Amount:</span> 
                                    <strong style="color: ${d.type === 'sent' ? '#ef4444' : '#22c55e'}; margin-left: 4px;">
                                        ${d.type === 'sent' ? '-' : '+'}${d.amount} ${data.tokenSymbol}
                                    </strong>
                                </div>
                                <div style="margin-bottom: 8px;">
                                    <span style="color: #9ca3af;">Date:</span> 
                                    <span style="color: white; margin-left: 4px;">${d.date}</span>
                                </div>
                                <div style="margin-bottom: 8px;">
                                    <span style="color: #9ca3af;">Hash:</span> 
                                    <code style="
                                        font-family: 'Monaco', 'Menlo', monospace;
                                        font-size: 11px;
                                        background: #374151;
                                        padding: 2px 6px;
                                        border-radius: 4px;
                                        margin-left: 4px;
                                        color: #e5e7eb;
                                    ">
                                        ${d.hash.slice(0, 12)}...
                                    </code>
                                </div>
                                ${d.from ? `
                                    <div style="margin-bottom: 8px;">
                                        <span style="color: #9ca3af;">From:</span> 
                                        <code style="
                                            font-family: 'Monaco', 'Menlo', monospace;
                                            font-size: 11px;
                                            background: #374151;
                                            padding: 2px 6px;
                                            border-radius: 4px;
                                            margin-left: 4px;
                                            color: #e5e7eb;
                                        ">
                                            ${d.from.slice(0, 10)}...
                                        </code>
                                    </div>
                                ` : ''}
                                ${d.to ? `
                                    <div style="margin-bottom: 8px;">
                                        <span style="color: #9ca3af;">To:</span> 
                                        <code style="
                                            font-family: 'Monaco', 'Menlo', monospace;
                                            font-size: 11px;
                                            background: #374151;
                                            padding: 2px 6px;
                                            border-radius: 4px;
                                            margin-left: 4px;
                                            color: #e5e7eb;
                                        ">
                                            ${d.to.slice(0, 10)}...
                                        </code>
                                    </div>
                                ` : ''}
                            </div>
                        </div>
                    `);
            })
            .on("mousemove", function(event: any) {
                tooltip
                    .style("left", (event.pageX + 15) + "px")
                    .style("top", (event.pageY - 10) + "px");
            })
            .on("mouseout", function(event: any, d: any) {
                // Reset node appearance
                d3.select(this)
                    .selectAll("circle")
                    .filter(function() { return d3.select(this).attr("stroke") === "white"; })
                    .transition()
                    .duration(200)
                    .attr("r", Math.max(10, Math.min(18, parseFloat(d.amount) * 2)))
                    .style("filter", "drop-shadow(0 3px 6px rgba(0,0,0,0.15))")

                // Hide tooltip
                tooltip
                    .style("opacity", 0)
                    .style("visibility", "hidden");
            })

        return () => {
            tooltip.style("opacity", 0)
        }
    }, [data, tooltipRef])

    return (
        <div className="glass-card rounded-2xl p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <div className="flex items-center space-x-3">
                        <button
                            onClick={onBack}
                            className="flex items-center space-x-2 px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                            <span>←</span>
                            <span>Back to Overview</span>
                        </button>
                        <div className="text-xl font-semibold text-gray-800 flex items-center">
                            <div
                                className="w-4 h-4 rounded-full mr-2"
                                style={{ backgroundColor: data.tokenColor }}
                            />
                            {data.tokenSymbol} Transaction Journey
                        </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-1 font-mono">
                        {data.walletAddress}
                    </p>
                </div>

                {/* Stats */}
                <div className="flex space-x-6 text-sm">
                    <div className="text-center">
                        <div className="font-semibold text-red-500">{data.totalSent}</div>
                        <div className="text-gray-600">Total Sent</div>
                    </div>
                    <div className="text-center">
                        <div className="font-semibold text-green-500">{data.totalReceived}</div>
                        <div className="text-gray-600">Total Received</div>
                    </div>
                    <div className="text-center">
                        <div className="font-semibold text-blue-500">{data.netFlow}</div>
                        <div className="text-gray-600">Net Flow</div>
                    </div>
                </div>
            </div>

            {/* Journey Timeline */}
            <div className="relative overflow-x-auto overflow-y-hidden rounded-lg border border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50 shadow-inner">
                <svg
                    ref={svgRef}
                    height="400"
                    className="block min-w-full"
                />
                <div ref={tooltipRef} className="tooltip" />
            </div>

            <div className="mt-4 text-center text-sm text-gray-500">
                💡 Hover over transactions for details • Red = Sent • Green = Received
            </div>
        </div>
    )
}