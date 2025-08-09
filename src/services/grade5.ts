import React from 'react';
import type { Topic, Question } from '../types';
import { randInt, gcd } from './utils';

export const generateG5Question = (topic: Topic): Omit<Question, 'id'> => {
  let text = '';
  let answer = '';
  let explanation = '';
  let figure: React.ReactNode | undefined = undefined;

  switch (topic.id) {
    case 'g5_decimals_multiplication': {
        const a = randInt(1, 99) / 10;
        const b = randInt(1, 99) / 10;
        text = `${a} × ${b} = ?`;
        answer = (a * b).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1');
        explanation = `小数のかけ算は、整数と同じように計算し、小数点の位置を調整します。答えは ${answer} です。`;
        break;
    }
    case 'g5_decimals_division': {
        const divisor = randInt(2, 9) / 10;
        const quotient = randInt(2, 10);
        const dividend = parseFloat((divisor * quotient).toFixed(2));
        text = `${dividend} ÷ ${divisor} = ?`;
        answer = quotient.toString();
        explanation = `小数点の位置をずらして整数で計算します。答えは ${answer} です。`;
        break;
    }
    case 'g5_fractions_simplify': {
        const common = randInt(2, 5);
        const num = randInt(1, 5);
        const den = randInt(num + 1, 9);
        text = `${num*common}/${den*common} を約分しなさい。`;
        answer = `${num}/${den}`;
        explanation = `分子と分母の最大公約数である${common}で両方を割ります。`;
        break;
    }
    case 'g5_fractions_common_denominator': {
        const d1 = randInt(2, 7);
        const d2 = randInt(d1 + 1, 9);
        const n1 = randInt(1, d1-1);
        const n2 = randInt(1, d2-1);
        text = `${n1}/${d1} と ${n2}/${d2} を通分しなさい。(例: 3/4,5/6)`;
        const lcm = (d1 * d2) / gcd(d1, d2);
        answer = `${n1*(lcm/d1)}/${lcm},${n2*(lcm/d2)}/${lcm}`;
        explanation = `${d1}と${d2}の最小公倍数は${lcm}です。それぞれ分母が${lcm}になるように分子を調整します。`;
        break;
    }
    case 'g5_fractions_addition': {
        const d = randInt(5, 15);
        const n1 = randInt(1, d - 1);
        const n2 = randInt(1, d - 1, [d-n1]);
        text = `${n1}/${d} + ${n2}/${d} = ?`;
        const num = n1 + n2;
        const common = gcd(num, d);
        const simplifiedNum = num / common;
        const simplifiedDen = d / common;
        answer = simplifiedDen === 1 ? simplifiedNum.toString() : `${simplifiedNum}/${simplifiedDen}`;
        explanation = `分母が同じなので分子を足します。${n1}+${n2}=${num}。${num}/${d}を約分して ${answer}。`;
        break;
    }
    case 'g5_fractions_subtraction': {
        const d = randInt(5, 15);
        const n1 = randInt(1, d - 1);
        const n2 = randInt(1, d - 1);
        const bigN = Math.max(n1, n2);
        const smallN = Math.min(n1, n2);
        text = `${bigN}/${d} - ${smallN}/${d} = ?`;
        const num = bigN - smallN;
        if (num === 0) {
            answer = '0';
        } else {
            const common = gcd(num, d);
            const simplifiedNum = num / common;
            const simplifiedDen = d / common;
            answer = simplifiedDen === 1 ? simplifiedNum.toString() : `${simplifiedNum}/${simplifiedDen}`;
        }
        explanation = `分母が同じなので分子を引きます。${bigN}-${smallN}=${num}。${num}/${d}を約分して ${answer}。`;
        break;
    }
    case 'g5_percentages': {
        const total = randInt(10, 50) * 10;
        const percentage = randInt(1, 9) * 10;
        text = `${total} の ${percentage}% はいくらですか？`;
        answer = (total * (percentage / 100)).toString();
        explanation = `${total}に割合(${percentage}/100)をかけると計算できます。${total} × ${percentage/100} = ${answer}。`;
        break;
    }
    case 'g5_common_multiples': {
        const n1 = randInt(4, 12);
        let n2 = randInt(4, 12);
        while (n1 === n2) n2 = randInt(4, 12);
        text = `${n1}と${n2}の最小公倍数は？`;
        answer = ((n1 * n2) / gcd(n1, n2)).toString();
        explanation = `${n1}と${n2}の倍数をリストアップし、最初の共通のものを探します。答えは${answer}です。`;
        break;
    }
     case 'g5_common_divisors': {
        const a = randInt(10, 50);
        let b = randInt(10, 50);
        while (a === b) b = randInt(10, 50);
        text = `${a}と${b}の最大公約数は？`;
        answer = gcd(a,b).toString();
        explanation = `${a}と${b}の約数をリストアップし、最大のものを探します。答えは${answer}です。`;
        break;
    }
    case 'g5_triangle_area': {
        const base = randInt(5, 20);
        const height = randInt(4, 15);
        text = `図の三角形の面積を求めなさい。(単位はcm)`;
        answer = ((base * height) / 2).toString();
        explanation = `三角形の面積 = 底辺 × 高さ ÷ 2。 ${base} × ${height} ÷ 2 = ${answer}cm²。`;
        
        const isRightAngled = Math.random() < 0.5;
        const svgWidth = 240;
        const svgHeight = 180;
        const maxDim = Math.max(base, height);
        const scale = 140 / maxDim;
        const basePx = base * scale;
        const heightPx = height * scale;
        const xOffset = (svgWidth - basePx) / 2;
        const yOffset = (svgHeight - heightPx) / 2;

        if (isRightAngled) {
            const points = `${xOffset},${yOffset} ${xOffset},${yOffset + heightPx} ${xOffset + basePx},${yOffset + heightPx}`;
            figure = React.createElement('svg', { width: svgWidth, height: svgHeight, viewBox: `0 0 ${svgWidth} ${svgHeight}` },
                React.createElement('polygon', { points, fill: "rgba(80, 160, 240, 0.3)", stroke: "#334155", strokeWidth: "2" }),
                React.createElement('text', { x: xOffset + basePx / 2, y: yOffset + heightPx + 20, fontSize: "16", textAnchor: "middle" }, `${base}cm`),
                React.createElement('text', { x: xOffset - 10, y: yOffset + heightPx / 2, fontSize: "16", textAnchor: "end", dominantBaseline: "middle" }, `${height}cm`),
                React.createElement('rect', { x: xOffset, y: yOffset + heightPx - 10, width: "10", height: "10", fill: "none", stroke: "#334155", strokeWidth: "1.5" })
            );
        } else {
            const skew = randInt(basePx * 0.2, basePx * 0.8);
            const points = `${xOffset},${yOffset + heightPx} ${xOffset + basePx},${yOffset + heightPx} ${xOffset + skew},${yOffset}`;
             figure = React.createElement('svg', { width: svgWidth, height: svgHeight, viewBox: `0 0 ${svgWidth} ${svgHeight}` },
                React.createElement('polygon', { points, fill: "rgba(80, 160, 240, 0.3)", stroke: "#334155", strokeWidth: "2" }),
                React.createElement('line', { x1: xOffset + skew, y1: yOffset, x2: xOffset + skew, y2: yOffset + heightPx, stroke: "#f59e0b", strokeWidth: "2", strokeDasharray: "4 2" }),
                React.createElement('text', { x: xOffset + basePx / 2, y: yOffset + heightPx + 20, fontSize: "16", textAnchor: "middle" }, `${base}cm`),
                React.createElement('text', { x: xOffset + skew + 5, y: yOffset + heightPx / 2, fontSize: "16", fill: "#f59e0b" }, `${height}cm`),
                React.createElement('rect', { x: xOffset + skew - 5, y: yOffset + heightPx - 10, width: "10", height: "10", fill: "none", stroke: "#f59e0b", strokeWidth: "1.5" })
            );
        }
        break;
    }
    default:
      return { text: `「${topic.name}」の問題は準備中です。`, answer: '', explanation: '' };
  }
  return { text, answer, explanation, figure };
};
