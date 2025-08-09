
import React from 'react';
import type { Topic, Question } from '../types';
import { randInt } from './utils';

export const generateG4Question = (topic: Topic): Omit<Question, 'id'> => {
  let text = '';
  let answer = '';
  let explanation = '';
  let figure: React.ReactNode | undefined = undefined;

  switch (topic.id) {
    case 'g4_addition_subtraction': {
      const a = randInt(100, 999);
      const b = randInt(100, 999);
      if (Math.random() > 0.5) {
        text = `${a} + ${b} = ?`;
        answer = (a + b).toString();
        explanation = `${a} + ${b} を筆算で計算します。答えは ${answer} です。`;
      } else {
        const large = Math.max(a, b);
        const small = Math.min(a, b);
        text = `${large} - ${small} = ?`;
        answer = (large - small).toString();
        explanation = `${large} - ${small} を筆算で計算します。答えは ${answer} です。`;
      }
      break;
    }
    case 'g4_multiplication': {
        const a = randInt(10, 99);
        const b = randInt(10, 99);
        text = `${a} × ${b} = ?`;
        answer = (a * b).toString();
        explanation = `${a} × ${b} を筆算で計算します。答えは ${answer} です。`;
        break;
    }
    case 'g4_division': {
        const divisor = randInt(2, 9);
        const quotient = randInt(10, 50);
        const dividend = divisor * quotient;
        text = `${dividend} ÷ ${divisor} = ?`;
        answer = quotient.toString();
        explanation = `わり算の筆算を使います。${dividend}の中に${divisor}がいくつ入るか考えます。答えは ${answer} です。`;
        break;
    }
    case 'g4_fractions_intro': {
        const d = randInt(3, 10);
        const n1 = randInt(1, d - 1);
        let n2 = randInt(1, d - 1);
        while (n1 === n2) n2 = randInt(1, d-1);
        text = `${n1}/${d} と ${n2}/${d} のうち、大きい方の分数を答えなさい。`;
        answer = n1 > n2 ? `${n1}/${d}` : `${n2}/${d}`;
        explanation = `分母が同じ分数は、分子が大きい方が大きくなります。したがって、${answer}が大きいです。`;
        break;
    }
    case 'g4_rounding': {
        const num = randInt(1000, 9999);
        const place = 100; // 百の位
        text = `${num}を百の位で四捨五入（百の位までの概数）しなさい。`;
        answer = (Math.round(num / place) * place).toString();
        explanation = `${num}の十の位は${(Math.floor(num/10)%10)}です。これを四捨五入すると、答えは${answer}になります。`;
        break;
    }
    case 'g4_unit_conversion': {
        const conversions = [
            { from: 'm', to: 'cm', factor: 100 },
            { from: 'km', to: 'm', factor: 1000 },
            { from: 'kg', to: 'g', factor: 1000 },
            { from: 'L', to: 'mL', factor: 1000 },
        ];
        const conv = conversions[randInt(0, conversions.length - 1)];
        const toSmallUnit = Math.random() > 0.5;

        if (toSmallUnit) { // e.g., 1.5m -> ? cm
            const value = randInt(11, 50) / 10; // 1.1 to 5.0
            text = `${value}${conv.from} は何 ${conv.to} ですか？`;
            answer = (value * conv.factor).toString();
            explanation = `1${conv.from}は${conv.factor}${conv.to}なので、${value} × ${conv.factor} = ${answer}${conv.to}。`;
        } else { // e.g., 150cm -> ? m
            const value = randInt(110, 500); // 110 to 500
            text = `${value}${conv.to} は何 ${conv.from} ですか？`;
            answer = (value / conv.factor).toString();
            explanation = `1${conv.from}は${conv.factor}${conv.to}なので、${value} ÷ ${conv.factor} = ${answer}${conv.from}。`;
        }
        break;
    }
    case 'g4_rectangle_area': {
        const width = randInt(5, 20);
        const height = randInt(5, 20);
        text = `図の長方形の面積を求めなさい。(単位はcm)`;
        answer = (width * height).toString();
        explanation = `長方形の面積 = たて × よこ。 ${height} × ${width} = ${answer}cm²。`;
        
        const svgWidth = 240;
        const svgHeight = 200;
        const maxDim = Math.max(width, height);
        const scale = 140 / maxDim; // Scale to a max dimension of 140px inside the SVG
        const rectWidth = width * scale;
        const rectHeight = height * scale;
        const xOffset = (svgWidth - rectWidth) / 2;
        const yOffset = (svgHeight - rectHeight) / 2;
        
        figure = React.createElement('svg', { width: svgWidth, height: svgHeight, viewBox: `0 0 ${svgWidth} ${svgHeight}` },
            React.createElement('rect', {
                x: xOffset, y: yOffset,
                width: rectWidth, height: rectHeight,
                fill: "rgba(80, 160, 240, 0.3)",
                stroke: "#334155",
                strokeWidth: "2"
            }),
            React.createElement('text', {
                x: xOffset + rectWidth / 2, y: yOffset + rectHeight + 20,
                fontSize: "16",
                textAnchor: "middle"
            }, `${width}cm`),
            React.createElement('text', {
                x: xOffset - 10, y: yOffset + rectHeight / 2,
                fontSize: "16",
                textAnchor: "end",
                dominantBaseline: "middle"
            }, `${height}cm`)
        );
        break;
    }
    default:
        return { text: `「${topic.name}」の問題は準備中です。`, answer: '', explanation: '' };
  }
  return { text, answer, explanation, figure };
};
