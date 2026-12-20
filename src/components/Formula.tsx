import { Fragment, type ReactNode } from 'react';

interface FormulaProps {
  readonly children: string;
  readonly className?: string;
}

/**
 * Renders chemical formulas and equations with semantic <sub> and <sup>
 * elements (e.g. O3 -> O₃, Cl• -> Cl• superscript, •CClF2 -> •CClF₂).
 * Never uses raw HTML injection.
 */
export function Formula({ children, className }: FormulaProps) {
  const nodes: ReactNode[] = [];
  let index = 0;

  while (index < children.length) {
    const ch = children[index];
    const prev = index > 0 ? children[index - 1] : '';

    if (ch === '•') {
      nodes.push(<sup key={`rad-${index}`}>•</sup>);
      index += 1;
      continue;
    }

    if (ch >= '0' && ch <= '9' && /[A-Za-z)]/.test(prev)) {
      let end = index + 1;
      while (end < children.length && children[end] >= '0' && children[end] <= '9') {
        end += 1;
      }
      nodes.push(<sub key={`sub-${index}`}>{children.slice(index, end)}</sub>);
      index = end;
      continue;
    }

    let textEnd = index + 1;
    while (textEnd < children.length) {
      const nextCh = children[textEnd];
      const nextPrev = children[textEnd - 1];
      if (nextCh === '•') break;
      if (nextCh >= '0' && nextCh <= '9' && /[A-Za-z)]/.test(nextPrev)) break;
      textEnd += 1;
    }

    nodes.push(<Fragment key={`txt-${index}`}>{children.slice(index, textEnd)}</Fragment>);
    index = textEnd;
  }

  return <span className={className ? `formula ${className}` : 'formula'}>{nodes}</span>;
}
