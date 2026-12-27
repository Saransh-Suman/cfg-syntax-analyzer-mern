import React, { useMemo } from 'react';

function layoutTree(root) {
  if (!root) return { nodes: [], edges: [], width: 600, height: 240 };

  let leafCounter = 0;
  const xSpacing = 76;
  const ySpacing = 74;
  const nodes = [];
  const edges = [];

  function assignPositions(node, depth) {
    if (!node.children || node.children.length === 0) {
      const x = leafCounter * xSpacing + 48;
      leafCounter++;
      const y = depth * ySpacing + 44;
      const positioned = { ...node, x, y };
      nodes.push(positioned);
      return positioned;
    }

    const positionedChildren = node.children.map((c) => assignPositions(c, depth + 1));
    const minX = positionedChildren[0].x;
    const maxX = positionedChildren[positionedChildren.length - 1].x;
    const x = (minX + maxX) / 2;
    const y = depth * ySpacing + 44;
    const positioned = { ...node, x, y };
    nodes.push(positioned);

    for (const child of positionedChildren) {
      edges.push({ from: positioned, to: child });
    }
    return positioned;
  }

  assignPositions(root, 0);
  const maxDepth = nodes.reduce((acc, n) => Math.max(acc, n.y), 120);
  const width = Math.max(leafCounter * xSpacing + 60, 480);
  const height = maxDepth + 60;
  return { nodes, edges, width, height };
}

export default function ParseTreeSVG({ tree }) {
  const { nodes, edges, width, height } = useMemo(() => layoutTree(tree), [tree]);

  if (!tree) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-800 text-sm text-slate-500">
        Run syntax analysis on a valid LL(1) grammar to visualize the Parse Tree.
      </div>
    );
  }

  return (
    <div className="overflow-auto rounded-xl border border-slate-800/80 bg-slate-950/60 p-4">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="mx-auto block"
      >
        <defs>
          <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {edges.map((e, i) => (
          <line
            key={i}
            x1={e.from.x}
            y1={e.from.y + 18}
            x2={e.to.x}
            y2={e.to.y - 18}
            stroke="rgba(148,163,184,0.35)"
            strokeWidth="1.75"
          />
        ))}

        {nodes.map((n) => {
          const isEps = n.symbol === 'ε';
          const isTerm = n.isTerminal;
          const fill = isEps
            ? 'rgba(100,116,139,0.2)'
            : isTerm
            ? 'rgba(16,185,129,0.16)'
            : 'rgba(99,102,241,0.22)';
          const stroke = isEps ? '#64748b' : isTerm ? '#34d399' : '#818cf8';
          const textFill = isEps ? '#94a3b8' : isTerm ? '#6ee7b7' : '#e0e7ff';

          return (
            <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
              <rect
                x={-26}
                y={-18}
                width={52}
                height={36}
                rx={10}
                fill={fill}
                stroke={stroke}
                strokeWidth="1.6"
              />
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fill={textFill}
                className="font-mono text-xs font-semibold select-none"
              >
                {n.symbol}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
