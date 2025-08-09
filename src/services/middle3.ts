import React from 'react';
import type { Topic, Question } from '../types';
import { randInt, gcd } from './utils';

export const generateM3Question = (topic: Topic): Omit<Question, 'id'> => {
  let text = '';
  let answer = '';
  let explanation = '';
  let figure: React.ReactNode | undefined = undefined;

  switch (topic.id) {
    case 'm3_factorization_basic': {
        const r1 = randInt(-7, 7, [0]);
        let r2 = randInt(-7, 7, [0, r1]);
        const b = r1 + r2;
        const c = r1 * r2;

        if (c === 0) { // Avoid cases handled by common factor
             return generateM3Question(topic);
        }

        let bStr = '';
        if (b !== 0) bStr = ` ${b > 0 ? '+' : '-'} ${Math.abs(b)}x`;
        if (b === 1) bStr = ' + x';
        if (b === -1) bStr = ' - x';
        
        const cStr = ` ${c > 0 ? '+' : '-'} ${Math.abs(c)}`;
        text = `x^2${bStr}${cStr} を因数分解しなさい。`;
        
        const r1Str = r1 > 0 ? `+${r1}` : `${r1}`;
        const r2Str = r2 > 0 ? `+${r2}` : `${r2}`;

        answer = `(x${r1Str})*(x${r2Str})`;

        explanation = `足して ${b}、かけて ${c} になる2つの数は ${r1} と ${r2} です。したがって、(x ${r1>0?`+ ${r1}`:`- ${-r1}`})(x ${r2>0?`+ ${r2}`:`- ${-r2}`}) と因数分解できます。`;
        break;
    }
    case 'm3_factorization_common_factor': {
        const common = randInt(2, 5);
        const a = randInt(2, 5);
        const b = randInt(2, 5, [a]);
        text = `${common*a}x + ${common*b} を因数分解しなさい。`;
        answer = `${common}(${a}x+${b})`;
        explanation = `共通因数 ${common} でくくります。答えは ${answer}。`;
        break;
    }
    case 'm3_factorization_formula': {
        const a = randInt(2, 9);
        const type = randInt(1,3);
        if(type === 1) { // x^2+2ax+a^2
            text = `x^2 + ${2*a}x + ${a*a} を因数分解しなさい。`;
            answer = `(x+${a})^2`;
            explanation = `公式 x^2+2ax+a^2 = (x+a)^2 を使います。答えは ${answer}。`;
        } else if (type === 2) { // x^2-2ax+a^2
            text = `x^2 - ${2*a}x + ${a*a} を因数分解しなさい。`;
            answer = `(x-${a})^2`;
            explanation = `公式 x^2-2ax+a^2 = (x-a)^2 を使います。答えは ${answer}。`;
        } else { // x^2-a^2
            text = `x^2 - ${a*a} を因数分解しなさい。`;
            answer = `(x+${a})*(x-${a})`;
            explanation = `公式 x^2-a^2 = (x+a)(x-a) を使います。答えは ${answer}。`;
        }
        break;
    }
    case 'm3_square_roots_simplify': {
        const inside = [2, 3, 5, 6, 7];
        const outside = randInt(2, 5);
        const num = (outside**2) * inside[randInt(0, inside.length-1)];
        text = `√${num} を簡単にしなさい。(a√bの形で)`;
        answer = `${outside}√${num / (outside**2)}`;
        explanation = `${num}を素因数分解すると ${outside}^2 × ${num/(outside**2)} となります。√の外に出せるのは${outside}です。答えは ${answer}。`;
        break;
    }
    case 'm3_square_roots_calculation': {
        const a = randInt(2, 5);
        const b = randInt(2, 5);
        const c = [2, 3, 5, 7][randInt(0,3)];
        if(Math.random() > 0.5){
            text = `${a}√${c} + ${b}√${c} = ?`;
            answer = `${a+b}√${c}`;
            explanation = `√の中が同じなので、係数を足し算します。(${a}+${b})√${c} = ${answer}。`;
        } else {
            const bigA = Math.max(a,b);
            const smallA = Math.min(a,b);
            text = `${bigA}√${c} - ${smallA}√${c} = ?`;
            if (bigA-smallA === 0) {
                 answer = '0';
            } else if (bigA-smallA === 1) {
                 answer = `√${c}`;
            } else {
                 answer = `${bigA-smallA}√${c}`;
            }
            explanation = `√の中が同じなので、係数を引き算します。(${bigA}-${smallA})√${c} = ${answer}。`;
        }
        break;
    }
    case 'm3_quadratic_equations_factorization': {
        const r1 = randInt(-5, 5, [0]);
        let r2 = randInt(-5, 5, [0, r1]);

        const b = -(r1 + r2);
        const c = r1 * r2;

        let bStr = '';
        if (b !== 0) bStr = b > 0 ? `+ ${b}x` : `- ${-b}x`;
        if (b === 1) bStr = `+ x`; if (b === -1) bStr = `- x`;
        
        const cStr = c > 0 ? `+ ${c}` : `- ${-c}`;
        text = `二次方程式 x^2 ${bStr} ${cStr} = 0 を解きなさい。(x= の形で, 複数の場合はカンマ区切りで)`;
        
        const roots = [r1,r2].sort((a,b) => a - b);
        answer = `x=${roots.join(',')}`;
        explanation = `因数分解すると (x ${r1 > 0 ? `- ${r1}`: `+ ${-r1}`})(x ${r2 > 0 ? `- ${r2}`: `+ ${-r2}`}) = 0 となります。したがって、解は x = ${r1} と x = ${r2} です。`;
        break;
    }
    case 'm3_quadratic_equations_formula': {
        const a = randInt(1, 3);
        const b = randInt(-7, 7);
        const c = randInt(-7, 7);
        const discriminant = b*b - 4*a*c;

        if (discriminant < 0) { //解なしは避ける
            return generateM3Question(topic);
        }

        let bStr = b > 0 ? `+ ${b}x` : `- ${-b}x`;
        let cStr = c > 0 ? `+ ${c}` : `- ${-c}`;
        text = `二次方程式 ${a === 1 ? '' : a}x^2 ${bStr} ${cStr} = 0 を解の公式を使って解きなさい。(x= の形で, 複数の場合はカンマ区切りで)`;

        const sqrtD = Math.sqrt(discriminant);
        if (sqrtD === Math.floor(sqrtD)) { // 解が整数の場合
            const x1 = (-b + sqrtD) / (2*a);
            const x2 = (-b - sqrtD) / (2*a);
             // 現状は有理数解のみを扱う
            if (!Number.isInteger(x1*100) || !Number.isInteger(x2*100)) {
                return generateM3Question(topic);
            }
            const roots = [x1, x2].sort((n1,n2) => n1-n2);
            answer = `x=${roots.join(',')}`;
        } else { // 解が平方根を含む場合
            // 現状は複雑になるので、ルートが外れる問題のみ出題
             return generateM3Question(topic);
        }
        explanation = `解の公式 x = (-b ± √(b^2-4ac))/2a を使います。答えは ${answer} です。`;
        break;
    }
    case 'm3_pythagorean_theorem': {
        const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
        const multiplier = randInt(1, 3);
        const [a, b, c] = triples[randInt(0, triples.length - 1)].map(n => n * multiplier);

        const askFor = randInt(1, 3); // 1: a, 2: b, 3: c
        let sideA: string | number, sideB: string | number, sideC: string | number;

        text = '図の直角三角形について、xの長さを求めなさい。';

        if (askFor === 1) { // aを求める
            answer = a.toString();
            explanation = `三平方の定理 a² + b² = c² より、x² + ${b}² = ${c}²。 x² = ${c*c - b*b} = ${a*a}。よって x = ${a}。`;
            sideA = 'x'; sideB = b; sideC = c;
        } else if (askFor === 2) { // bを求める
            answer = b.toString();
            explanation = `三平方の定理 a² + b² = c² より、${a}² + x² = ${c}²。 x² = ${c*c - a*a} = ${b*b}。よって x = ${b}。`;
            sideA = a; sideB = 'x'; sideC = c;
        } else { // cを求める
            answer = c.toString();
            explanation = `三平方の定理 a² + b² = c² より、x² = ${a}² + ${b}² = ${a*a + b*b} = ${c*c}。よって x = ${c}。`;
            sideA = a; sideB = b; sideC = 'x';
        }

        const svgWidth = 220, svgHeight = 200;
        const maxDim = 160;
        const scale = maxDim / Math.max(a, b);
        const base = a * scale;
        const height = b * scale;
        const xOffset = (svgWidth - base) / 2;
        const yOffset = (svgHeight - height) / 2;
        
        figure = React.createElement('svg', { width: svgWidth, height: svgHeight, viewBox: `0 0 ${svgWidth} ${svgHeight}` },
            React.createElement('polygon', {
                points: `${xOffset},${yOffset+height} ${xOffset+base},${yOffset+height} ${xOffset+base},${yOffset}`,
                fill: "rgba(80, 160, 240, 0.3)",
                stroke: "#334155",
                strokeWidth: "2"
            }),
            React.createElement('rect', {
                x: xOffset+base-10, y: yOffset+height-10,
                width: "10", height: "10",
                stroke: "#334155", strokeWidth: "1.5", fill: "none"
            }),
            React.createElement('text', { x: xOffset+base/2, y: yOffset+height+20, textAnchor:"middle", fontSize:"16" }, sideA),
            React.createElement('text', { x: xOffset+base+10, y: yOffset+height/2, dominantBaseline:"middle", fontSize:"16" }, sideB),
            React.createElement('text', { x: xOffset+base/2-10, y: yOffset+height/2-10, dominantBaseline:"middle", textAnchor:"end", transform: `rotate(-${Math.atan(height/base)*180/Math.PI} ${xOffset+base/2} ${yOffset+height/2})`, fontSize:"16" }, sideC)
        );
        break;
    }
    default:
      return { text: `「${topic.name}」の問題は準備中です。`, answer: '', explanation: '' };
  }
  return { text, answer, explanation, figure };
};
