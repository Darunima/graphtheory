import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { AlgorithmResult } from "@/types/graph";

export const generatePDF = (
  result: AlgorithmResult,
  algorithmName: string,
  sourceNode: string,
  destNode: string
) => {
  const pdf = new jsPDF();
  let yPos = 20;

  // Title
  pdf.setFontSize(20);
  pdf.setTextColor(59, 130, 246); // Primary color
  pdf.text("NetworkSense Algorithm Report", 105, yPos, { align: "center" });
  
  yPos += 15;
  pdf.setFontSize(12);
  pdf.setTextColor(100, 100, 100);
  pdf.text(`Algorithm: ${algorithmName}`, 20, yPos);
  
  if (sourceNode && destNode) {
    yPos += 8;
    pdf.text(`Source: ${sourceNode} → Destination: ${destNode}`, 20, yPos);
  }
  
  yPos += 15;
  pdf.setDrawColor(200, 200, 200);
  pdf.line(20, yPos, 190, yPos);
  yPos += 10;

  // Graph Analysis
  if (result.graphAnalysis) {
    const ga = result.graphAnalysis;
    pdf.setFontSize(14);
    pdf.setTextColor(0, 0, 0);
    pdf.text("📊 Graph Structure Analysis", 20, yPos);
    yPos += 10;

    pdf.setFontSize(10);
    pdf.setTextColor(60, 60, 60);
    pdf.text(`Total Nodes: ${ga.totalNodes}`, 25, yPos);
    yPos += 6;
    pdf.text(`Total Edges: ${ga.totalEdges}`, 25, yPos);
    yPos += 6;
    pdf.text(`Average Degree: ${ga.averageDegree.toFixed(2)}`, 25, yPos);
    yPos += 6;
    pdf.text(`Graph Connectivity: ${ga.isConnected ? "Connected" : "Disconnected"}`, 25, yPos);
    yPos += 10;

    // Node Analysis Table
    if (ga.nodeAnalyses.length > 0) {
      pdf.setFontSize(12);
      pdf.setTextColor(0, 0, 0);
      pdf.text("🔍 Node-by-Node Analysis", 20, yPos);
      yPos += 5;

      const nodeTableData = ga.nodeAnalyses.map((na) => [
        na.nodeId,
        na.degree.toString(),
        na.neighbors.join(", ") || "None",
        na.possiblePathsCount.toString(),
      ]);

      autoTable(pdf, {
        startY: yPos,
        head: [["Node", "Degree", "Neighbors", "Reachable Nodes"]],
        body: nodeTableData,
        theme: "striped",
        headStyles: { fillColor: [59, 130, 246] },
        styles: { fontSize: 9 },
        margin: { left: 20, right: 20 },
      });

      yPos = (pdf as any).lastAutoTable.finalY + 10;
    }
  }

  // Best Path Summary
  if (result.path.length > 0) {
    // Check if we need a new page
    if (yPos > 250) {
      pdf.addPage();
      yPos = 20;
    }

    pdf.setFontSize(14);
    pdf.setTextColor(0, 0, 0);
    pdf.text("🎯 Optimal Path Found", 20, yPos);
    yPos += 10;

    pdf.setFontSize(10);
    pdf.setTextColor(60, 60, 60);
    pdf.text(`Path: ${result.path.join(" → ")}`, 25, yPos);
    yPos += 6;
    pdf.text(`Total Cost: ${result.cost === Infinity ? "∞" : result.cost.toFixed(2)}`, 25, yPos);
    yPos += 6;
    pdf.text(`Number of Hops: ${result.hops}`, 25, yPos);
    yPos += 10;
  }

  // All Possible Paths
  if (result.allPaths && result.allPaths.length > 0) {
    if (yPos > 200) {
      pdf.addPage();
      yPos = 20;
    }

    pdf.setFontSize(14);
    pdf.setTextColor(0, 0, 0);
    pdf.text(`🛤️ All Possible Paths (${result.allPaths.length})`, 20, yPos);
    yPos += 5;

    const pathTableData = result.allPaths.map((p, idx) => [
      `#${idx + 1}`,
      p.path.join(" → "),
      p.cost.toFixed(2),
      p.hops.toString(),
    ]);

    autoTable(pdf, {
      startY: yPos,
      head: [["#", "Path", "Cost", "Hops"]],
      body: pathTableData,
      theme: "grid",
      headStyles: { fillColor: [34, 197, 94] },
      styles: { fontSize: 8 },
      margin: { left: 20, right: 20 },
      columnStyles: {
        1: { cellWidth: 80 },
      },
    });

    yPos = (pdf as any).lastAutoTable.finalY + 10;
  }

  // Step-by-Step Analysis
  if (result.steps && result.steps.length > 0) {
    if (yPos > 200 || result.allPaths?.length) {
      pdf.addPage();
      yPos = 20;
    }

    pdf.setFontSize(14);
    pdf.setTextColor(0, 0, 0);
    pdf.text(`📝 Step-by-Step Execution (${result.steps.length} steps)`, 20, yPos);
    yPos += 5;

    const stepTableData = result.steps.slice(0, 50).map((step, idx) => [
      `${idx + 1}`,
      step.currentNode || "-",
      step.message,
    ]);

    autoTable(pdf, {
      startY: yPos,
      head: [["Step", "Node", "Description"]],
      body: stepTableData,
      theme: "plain",
      headStyles: { fillColor: [168, 85, 247], textColor: [255, 255, 255] },
      styles: { fontSize: 8, cellPadding: 3 },
      margin: { left: 20, right: 20 },
      columnStyles: {
        0: { cellWidth: 15 },
        1: { cellWidth: 20 },
        2: { cellWidth: 135 },
      },
    });

    if (result.steps.length > 50) {
      yPos = (pdf as any).lastAutoTable.finalY + 5;
      pdf.setFontSize(9);
      pdf.setTextColor(150, 150, 150);
      pdf.text(`... (${result.steps.length - 50} more steps omitted)`, 25, yPos);
    }
  }

  // Footer
  const pageCount = (pdf as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i);
    pdf.setFontSize(9);
    pdf.setTextColor(150, 150, 150);
    pdf.text(
      `Generated by NetworkSense | Page ${i} of ${pageCount}`,
      105,
      285,
      { align: "center" }
    );
  }

  // Save
  const timestamp = new Date().toISOString().split("T")[0];
  pdf.save(`NetworkSense_${algorithmName}_${timestamp}.pdf`);
};
