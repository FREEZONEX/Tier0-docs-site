/** @returns {import('astro').AstroIntegration} */
export default function mermaidEdgeLabels() {
	return {
		name: 'mermaid-edge-labels',
		hooks: {
			'astro:config:setup': ({ injectScript }) => {
				injectScript('page', `
function parseEdgePoints(path) {
	const encoded = path.getAttribute('data-points');
	if (encoded) {
		try {
			return JSON.parse(atob(encoded));
		} catch {
			return null;
		}
	}

	const d = path.getAttribute('d');
	if (!d) return null;

	const numbers = d.match(/-?[\\d.]+/g);
	if (!numbers || numbers.length < 4) return null;

	return [
		{ x: Number(numbers[0]), y: Number(numbers[1]) },
		{ x: Number(numbers[numbers.length - 2]), y: Number(numbers[numbers.length - 1]) },
	];
}

function fitSvgViewBox(svg, pad) {
	const padValue = pad ?? 6;
	const current = svg.viewBox.baseVal;
	const tightBounds = svg.closest('.t0-foundation-mermaid')
		? svg.querySelector('g.root')?.getBBox()
		: null;
	let minX = tightBounds?.x ?? current.x;
	let minY = tightBounds?.y ?? current.y;
	let maxX = tightBounds ? tightBounds.x + tightBounds.width : current.x + current.width;
	let maxY = tightBounds ? tightBounds.y + tightBounds.height : current.y + current.height;

	for (const edgeLabel of svg.querySelectorAll('g.edgeLabel')) {
		const outer = edgeLabel.getAttribute('transform')?.match(/translate\\(([-\\d.]+),\\s*([-\\d.]+)\\)/);
		if (!outer) continue;

		const anchorX = Number(outer[1]);
		const anchorY = Number(outer[2]);
		const labelInner = edgeLabel.querySelector('.label');
		const inner = labelInner?.getAttribute('transform')?.match(/translate\\(([-\\d.]+),\\s*([-\\d.]+)\\)/);
		if (!inner) continue;

		const offsetX = Number(inner[1]);
		const offsetY = Number(inner[2]);
		const foreignObject = labelInner.querySelector('foreignObject');
		const labelWidth = Number(foreignObject?.getAttribute('width')) || 0;
		const labelHeight = Number(foreignObject?.getAttribute('height')) || 0;
		const left = anchorX + offsetX;
		const top = anchorY + offsetY;

		minX = Math.min(minX, left);
		minY = Math.min(minY, top);
		maxX = Math.max(maxX, left + labelWidth);
		maxY = Math.max(maxY, top + labelHeight);
	}

	svg.setAttribute(
		'viewBox',
		[
			minX - padValue,
			minY - padValue,
			maxX - minX + padValue * 2,
			maxY - minY + padValue * 2,
		].join(' '),
	);
}

function adjustMermaidEdgeLabels(root) {
	const svg = root.querySelector('svg');
	if (!svg) return;

	const paths = svg.querySelectorAll('path.flowchart-link[data-id], path.edge-thickness-normal[data-id]');
	const lineGap = 4;
	const sideGap = 8;

	for (const path of paths) {
		const id = path.getAttribute('data-id');
		if (!id) continue;

		const labelInner = svg.querySelector('g.edgeLabel .label[data-id="' + id + '"]');
		if (!labelInner) continue;

		const points = parseEdgePoints(path);
		if (!points || points.length < 2) continue;

		const start = points[0];
		const end = points[points.length - 1];
		const dx = end.x - start.x;
		const dy = end.y - start.y;

		const foreignObject = labelInner.querySelector('foreignObject');
		const labelWidth = foreignObject ? Number(foreignObject.getAttribute('width')) || 60 : 60;
		const labelHeight = foreignObject ? Number(foreignObject.getAttribute('height')) || 24 : 24;

		const forceRight = root.closest('.t0-journey-mermaid') &&
			['跳过可选步骤', '任意の手順を省略', '선택 단계 건너뛰기']
				.some((text) => labelInner.textContent?.includes(text));
		const preferSide =
			Math.abs(dy) >= Math.abs(dx) ||
			(dy > 0 && Math.abs(dx) > Math.abs(dy) * 0.9 && Math.abs(dy) > 80);

		if (preferSide || forceRight) {
			const placeRight = forceRight || dx > 0;
			const offsetX = placeRight ? sideGap : -labelWidth - sideGap;
			labelInner.setAttribute(
				'transform',
				'translate(' + offsetX + ', ' + (-labelHeight / 2) + ')',
			);
		} else {
			const below = dy > 0;
			const offsetY = below ? lineGap : -labelHeight - lineGap;
			labelInner.setAttribute(
				'transform',
				'translate(' + (-labelWidth / 2) + ', ' + offsetY + ')',
			);
		}
	}

	fitSvgViewBox(svg, 6);

	// Shrink wide diagrams to the content column; keep small ones at natural size
	// (width:100% was blowing up 2-node charts like Connect Data).
	const vb = svg.viewBox.baseVal;
	const styles = getComputedStyle(root);
	const padX =
		(parseFloat(styles.paddingLeft) || 0) + (parseFloat(styles.paddingRight) || 0);
	const available = Math.max(root.clientWidth - padX, 0);

	svg.removeAttribute('height');
	svg.style.setProperty('height', 'auto', 'important');
	svg.style.setProperty('max-width', '100%', 'important');

	if (svg.closest('.t0-foundation-mermaid') || (vb.width > 0 && available > 0 && vb.width > available)) {
		root.style.width = '100%';
		svg.setAttribute('width', '100%');
		svg.style.setProperty('width', '100%', 'important');
	} else {
		root.style.width = '';
		const natural = Math.ceil(vb.width || 0);
		if (natural > 0) {
			svg.setAttribute('width', String(natural));
			svg.style.setProperty('width', natural + 'px', 'important');
		} else {
			svg.style.removeProperty('width');
		}
	}
	root.style.overflowX = '';
}

function adjustAllMermaidEdgeLabels() {
	document.querySelectorAll('pre.mermaid[data-processed]').forEach(adjustMermaidEdgeLabels);
}

function scheduleAdjust() {
	requestAnimationFrame(() => {
		requestAnimationFrame(() => {
			adjustAllMermaidEdgeLabels();
			// Mermaid can reset svg width after the first paint.
			setTimeout(adjustAllMermaidEdgeLabels, 50);
			setTimeout(adjustAllMermaidEdgeLabels, 250);
			setTimeout(adjustAllMermaidEdgeLabels, 800);
		});
	});
}

const observer = new MutationObserver((mutations) => {
	for (const mutation of mutations) {
		if (
			mutation.type === 'attributes' &&
			mutation.attributeName === 'data-processed' &&
			mutation.target.matches?.('pre.mermaid[data-processed]')
		) {
			scheduleAdjust();
			return;
		}

		if (mutation.type === 'childList') {
			for (const node of mutation.addedNodes) {
				if (
					node instanceof Element &&
					(node.matches('pre.mermaid[data-processed]') ||
						node.querySelector?.('pre.mermaid[data-processed] svg'))
				) {
					scheduleAdjust();
					return;
				}
			}
		}
	}
});

observer.observe(document.documentElement, {
	subtree: true,
	childList: true,
	attributes: true,
	attributeFilter: ['data-processed'],
});

document.addEventListener('astro:after-swap', scheduleAdjust);
scheduleAdjust();
`);
			},
		},
	};
}
