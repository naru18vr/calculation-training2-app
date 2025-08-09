import React from 'react';
import type { Topic, Question } from '../types';
import { randInt, formatNum, primeFactorize } from './utils';

export const generateM1Question = (topic: Topic): Omit<Question, 'id'> => {
  let text = '';
  let answer = '';
  let explanation = '';
  let figure: React.ReactNode | undefined = undefined;

  switch (topic.id) {
    case 'm1_positive_negative_addition': {
        let a = randInt(1, 10);
        let b = randInt(1, 10);
        const type = randInt(1, 3);
        if (type === 1) a = -a; // (-a) + b
        else if (type === 2) b = -b; // a + (-b)
        else { a = -a; b = -b; } // (-a) + (-b)
        text = `${formatNum(a)} + ${formatNum(b)} = ?`;
        answer = (a + b).toString();
        explanation = `正負の数の足し算ルールに従って計算します。答えは ${answer} です。`;
        break;
    }
    case 'm1_positive_negative_subtraction': {
        let a = randInt(1, 10);
        let b = randInt(1, 10);
        const type = randInt(1, 4);
        if (type === 1) { b = -b; } // a - (-b)
        else if (type === 2) { a = -a; } // (-a) - b
        else if (type === 3) { a = -a; b = -b; } // (-a) - (-b)
        else { if (a > b) [a, b] = [b, a]; } // small - big
        text = `${formatNum(a)} - ${formatNum(b)} = ?`;
        answer = (a - b).toString();
        explanation = `正負の数の引き算ルールに従って計算します。答えは ${answer} です。`;
        break;
    }
    case 'm1_positive_negative_multiplication': {
        let a = randInt(2, 10);
        let b = randInt(2, 10);
        const type = randInt(1, 3);
        if (type === 1) a = -a; // (-a) * b
        else if (type === 2) b = -b; // a * (-b)
        else { a = -a; b = -b; } // (-a) * (-b)
        text = `${formatNum(a)} × ${formatNum(b)} = ?`;
        answer = (a * b).toString();
        explanation = `正負の数の掛け算ルールに従って計算します。答えは ${answer} です。`;
        break;
    }
    case 'm1_positive_negative_division': {
        let quotient = randInt(2, 10);
        let divisor = randInt(2, 10);
        const type = randInt(1, 3);
        if (type === 1) quotient = -quotient; // result is negative
        else if (type === 2) divisor = -divisor; // result is negative
        else { quotient = -quotient; divisor = -divisor; } // result is positive
        const dividend = quotient * divisor;
        text = `${formatNum(dividend)} ÷ ${formatNum(divisor)} = ?`;
        answer = quotient.toString();
        explanation = `正負の数の割り算ルールに従って計算します。答えは ${answer} です。`;
        break;
    }
    case 'm1_algebraic_expressions': {
        const a = randInt(-5, 5, [0]);
        const b = randInt(-9, 9);
        const c = randInt(-5, 5, [0]);
        const d = randInt(-9, 9);
        const op = Math.random() > 0.5 ? '+' : '-';
        
        const formatExpr = (coeff: number, cons: number) => {
            let parts = [];
            if (coeff !== 0) {
                 if (coeff === 1) parts.push('x');
                 else if (coeff === -1) parts.push('-x');
                 else parts.push(`${coeff}x`);
            }
            if (cons !== 0) {
                if (cons > 0) parts.push(`+ ${cons}`);
                else parts.push(`- ${-cons}`);
            }
            return parts.length > 0 ? parts.join(' ') : '0';
        };

        text = `(${formatExpr(a,b)}) ${op} (${formatExpr(c,d)}) を計算しなさい。`;

        const xCoeff = op === '+' ? a + c : a - c;
        const constTerm = op === '+' ? b + d : b - d;

        let res = '';
        if (xCoeff !== 0) {
            res += `${xCoeff === 1 ? '' : xCoeff === -1 ? '-' : xCoeff}x`;
        }
        if (constTerm !== 0) {
            if (constTerm > 0 && xCoeff !== 0) res += `+${constTerm}`;
            else res += `${constTerm}`;
        }
        if(res === '') res = '0';
        answer = res;
        explanation = `xの項同士、定数項同士をまとめます。答えは ${answer}。`;
        break;
    }
    case 'm1_linear_equations_basic': {
        const a = randInt(2, 5);
        const b = randInt(-10, 10, [0]);
        const x = randInt(-5, 5, [0]);
        const c = a * x + b;
        text = `${a}x ${b > 0 ? `+ ${b}` : `- ${-b}`} = ${c} を解きなさい。(x=の形で)`;
        answer = `x=${x}`;
        explanation = `1. 両辺から${b}を引く: ${a}x = ${c - b}。 2. 両辺を${a}で割る: x = ${x}。`;
        break;
    }
    case 'm1_linear_equations_parentheses': {
        const x = randInt(-3, 3, [0]);
        const a = randInt(2, 5);
        const b = randInt(-5, 5, [0]);
        const c = randInt(-5, 5, [0]);
        const d = randInt(-10, 10);
        const rightSide = a * (x + b) + c * x;
        text = `${a}(x + ${b}) + ${c}x = ${rightSide} を解きなさい。(x=の形で)`;
        answer = `x=${x}`;
        explanation = `まず括弧を展開し、xの項と定数項をそれぞれまとめ、移項して解を求めます。答えは${answer}。`
        break;
    }
    case 'm1_direct_proportion': {
        const a = randInt(2, 10);
        const x1 = randInt(2, 10);
        const y1 = a * x1;
        const x2 = randInt(2, 10, [x1]);
        const y2 = a * x2;
        text = `yはxに比例し、x=${x1}のときy=${y1}です。x=${x2}のとき、yはいくつですか？`;
        answer = y2.toString();
        explanation = `比例定数は y/x = ${y1}/${x1} = ${a}。よって y = ${a}x。x=${x2}を代入すると y = ${a} × ${x2} = ${y2}。`;
        break;
    }
    case 'm1_inverse_proportion': {
        const k = [12, 18, 24, 30, 36, 48, 60][randInt(0,6)];
        const x1 = [2,3,4,6].filter(n => k % n === 0)[0] || 2;
        const y1 = k/x1;
        const x2 = [2,3,4,5,6,8].filter(n => k % n === 0 && n !== x1)[0] || 3;
        const y2 = k/x2;
        text = `yはxに反比例し、x=${x1}のときy=${y1}です。x=${x2}のとき、yはいくつですか？`;
        answer = y2.toString();
        explanation = `反比例では xy = k が一定です。k = ${x1} × ${y1} = ${k}。x=${x2}を代入すると、y = ${k} / ${x2} = ${answer}。`;
        break;
    }
    case 'm1_prime_factorization': {
        const numbers = [12, 18, 20, 24, 30, 36, 40, 48, 50, 60, 72, 75, 80, 90, 100];
        const numToFactor = numbers[randInt(0, numbers.length - 1)];
        text = `${numToFactor} を素因数分解しなさい。 (例: 2^2*3)`;
        
        const factors = primeFactorize(numToFactor);
        const answerString = Object.entries(factors)
            .sort(([baseA], [baseB]) => Number(baseA) - Number(baseB))
            .map(([base, exp]) => (exp > 1 ? `${base}^${exp}` : base))
            .join('*');
        
        answer = answerString;
        explanation = `${numToFactor}を素数で順に割っていくと、${answer.replace(/\*/g, ' × ')} となります。`;
        break;
    }
    case 'm1_solid_volume': {
        const isCylinder = Math.random() > 0.5;
        if(isCylinder) {
            const r = randInt(2, 5);
            const h = randInt(3, 10);
            text = `図の円柱の体積を求めなさい。(円周率はπとする)`;
            answer = `${r*r*h}π`;
            explanation = `円柱の体積 = 底面積 × 高さ = (半径)² × π × 高さ。 (${r})² × π × ${h} = ${answer}。`;
            
            const scale = 12;
            const rx = r * scale;
            const ry = rx * 0.4;
            const h_px = h * scale;
            const svgWidth = 240, svgHeight = 220;
            const cx = svgWidth / 2;
            const yOffset = (svgHeight - h_px) / 2;
            
            figure = React.createElement('svg', { width: svgWidth, height: svgHeight, viewBox: `0 0 ${svgWidth} ${svgHeight}` },
                React.createElement('ellipse', { cx:cx, cy:yOffset, rx:rx, ry:ry, fill: "rgba(80, 160, 240, 0.3)", stroke: "#334155", strokeWidth:"2" }),
                React.createElement('ellipse', { cx:cx, cy:yOffset+h_px, rx:rx, ry:ry, fill: "rgba(80, 160, 240, 0.3)", stroke: "#334155", strokeWidth:"2", fillOpacity: "0.8" }),
                React.createElement('line', { x1:cx-rx, y1:yOffset, x2:cx-rx, y2:yOffset+h_px, stroke: "#334155", strokeWidth:"2" }),
                React.createElement('line', { x1:cx+rx, y1:yOffset, x2:cx+rx, y2:yOffset+h_px, stroke: "#334155", strokeWidth:"2" }),
                React.createElement('text', { x: cx, y: yOffset + h_px + 20, textAnchor:"middle", fontSize:"14" }, `半径 ${r}cm`),
                React.createElement('text', { x: cx - rx - 10, y: yOffset+h_px/2, textAnchor:"end", dominantBaseline:"middle", fontSize:"14" }, `高さ ${h}cm`)
            );

        } else { // Rectangular Prism
            const l = randInt(3, 8);
            const w = randInt(3, 8);
            const h = randInt(3, 8);
            text = `図の直方体の体積を求めなさい。(単位はcm)`;
            answer = (l*w*h).toString();
            explanation = `直方体の体積 = たて × よこ × 高さ。 ${l} × ${w} × ${h} = ${answer}cm³。`;

            const svgWidth=240, svgHeight=220;
            const scale = 12;
            const lg = l*scale, wx = w*scale*0.7, wy = w*scale*0.4, hg = h*scale;
            const sx = (svgWidth - lg - wx) / 2, sy = (svgHeight - hg + wy) / 2;
            
            figure = React.createElement('svg', { width: svgWidth, height: svgHeight, viewBox: `0 0 ${svgWidth} ${svgHeight}` },
              React.createElement('path', { d: `M${sx} ${sy+hg} L${sx+lg} ${sy+hg} L${sx+lg} ${sy} L${sx} ${sy} Z`, fill:"rgba(80, 160, 240, 0.2)", stroke:"#334155", strokeWidth:"2"}),
              React.createElement('path', { d: `M${sx} ${sy} L${sx+wx} ${sy-wy} L${sx+lg+wx} ${sy-wy} L${sx+lg} ${sy} Z`, fill:"rgba(80, 160, 240, 0.4)", stroke:"#334155", strokeWidth:"2"}),
              React.createElement('path', { d: `M${sx+lg} ${sy} L${sx+lg+wx} ${sy-wy} L${sx+lg+wx} ${sy-wy+hg} L${sx+lg} ${sy+hg} Z`, fill:"rgba(80, 160, 240, 0.6)", stroke:"#334155", strokeWidth:"2"}),
              React.createElement('text', { x: sx+lg/2, y: sy+hg+15, textAnchor:"middle", fontSize:"14" }, `${l}cm`),
              React.createElement('text', { x: sx+lg+wx/2+5, y: sy-wy/2+hg, textAnchor:"middle", fontSize:"14"}, `${w}cm`),
              React.createElement('text', { x: sx-10, y: sy+hg/2, textAnchor:"end", dominantBaseline:"middle", fontSize:"14" }, `${h}cm`)
            );
        }
        break;
    }
    default:
      return { text: `「${topic.name}」の問題は準備中です。`, answer: '', explanation: '' };
  }
  return { text, answer, explanation, figure };
};
