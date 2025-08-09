import React from 'react';
import type { Topic, Question } from '../types';
import { randInt, formatNum } from './utils';

export const generateM2Question = (topic: Topic): Omit<Question, 'id'> => {
  let text = '';
  let answer = '';
  let explanation = '';
  let figure: React.ReactNode | undefined = undefined;
    
  const formatEq = (a:number, b:number, c:number) => {
    let eq = '';
    if (a!==0) eq += `${a===1?'' : a===-1?'-' : a}x `;
    if (b!==0) {
        if (b > 0 && a !== 0) eq += `+ `;
        else if (b < 0) eq += `- `;
        eq += `${Math.abs(b)===1 ? '' : Math.abs(b)}y `;
    }
    return eq.trim() + ` = ${c}`;
  }

  switch (topic.id) {
    case 'm2_simultaneous_equations_elimination': { // 加減法
        const x = randInt(-4, 4, [0]);
        const y = randInt(-4, 4, [0]);
        let a1 = randInt(1, 3), a2 = randInt(1, 3);
        let b1 = randInt(1, 3), b2 = randInt(1, 3);
        if(Math.random() < 0.5) b1 = -b1; //符号を違うものにする
        else b2 = -b2;

        const c1 = a1*x + b1*y;
        const c2 = a2*x + b2*y;

        text = `連立方程式を解きなさい: ${formatEq(a1,b1,c1)},  ${formatEq(a2,b2,c2)} (x= ,y= の形で)`;
        answer = `x=${x},y=${y}`;
        explanation = `加減法で解くのがおすすめです。答えは x=${x}, y=${y} です。`;
        break;
    }
    case 'm2_simultaneous_equations_substitution': { // 代入法
        const x = randInt(-4, 4, [0]);
        const y = randInt(-4, 4, [0]);
        const substituteX = Math.random() < 0.5;

        let firstEqText: string;
        const a2 = randInt(2, 4);
        const b2 = randInt(2, 4);
        const c2 = a2 * x + b2 * y;

        if (substituteX) {
            // x = Ay + B
            const A = randInt(1, 3) * (Math.random() < 0.5 ? 1 : -1);
            const B = x - A * y;
            firstEqText = `x = ${A === 1 ? '' : A === -1 ? '-' : A}y ${B >= 0 ? `+ ${B}` : `- ${-B}`}`;
        } else {
            // y = Ax + B
            const A = randInt(1, 3) * (Math.random() < 0.5 ? 1 : -1);
            const B = y - A * x;
            firstEqText = `y = ${A === 1 ? '' : A === -1 ? '-' : A}x ${B >= 0 ? `+ ${B}` : `- ${-B}`}`;
        }
        
        text = `連立方程式を解きなさい: ${firstEqText},  ${formatEq(a2,b2,c2)} (x= ,y= の形で)`;
        answer = `x=${x},y=${y}`;
        explanation = `代入法で解くのがおすすめです。答えは x=${x}, y=${y} です。`;
        break;
    }
    case 'm2_linear_functions_value': { // 値の計算
        const a = randInt(-3, 3, [0]);
        const b = randInt(-5, 5);
        const x = randInt(-5, 5);
        const y = a * x + b;
        text = `一次関数 y = ${a === 1 ? '' : a === -1 ? '-' : a}x ${b >= 0 ? `+ ${b}` : `- ${-b}`} について、x=${x}のときのyの値を求めなさい。`;
        explanation = `y = ${a === 1 ? '' : a === -1 ? '-' : a}x ${b >= 0 ? `+ ${b}` : `- ${-b}`} の式に x=${x} を代入します。y = ${a} × (${x}) ${b >= 0 ? `+ ${b}` : `- ${-b}`} = ${y}。`;
        answer = y.toString();
        break;
    }
    case 'm2_linear_functions_equation': { // 式の決定
        const a = randInt(-3, 3, [0]);
        const b = randInt(-5, 5);
        const x1 = randInt(-5, 5, [0]);
        const y1 = a * x1 + b;
        let x2 = randInt(-5, 5, [0, x1]);
        const y2 = a * x2 + b;

        text = `点(${x1}, ${y1})と点(${x2}, ${y2})を通る一次関数の式を求めなさい。(y=ax+bの形で)`;
        answer = `y=${a === 1 ? '' : a === -1 ? '-' : a}x${b > 0 ? `+${b}` : b < 0 ? `${b}` : ''}`;
        explanation = `傾きaは(y2-y1)/(x2-x1)で計算し、切片bを求めます。答えは ${answer}。`;
        break;
    }
    case 'm2_expression_expansion_basic': {
        const a = randInt(-7, 7, [0]);
        const b = randInt(-7, 7, [0]);
        text = `(x ${a > 0 ? `+ ${a}` : `- ${-a}`})(x ${b > 0 ? `+ ${b}` : `- ${-b}`}) を展開しなさい。`;
        const xCoeff = a + b;
        const constTerm = a * b;
        
        let res = 'x^2';
        if (xCoeff !== 0) res += `${xCoeff > 0 ? '+' : ''}${xCoeff === 1 ? '' : xCoeff === -1 ? '-' : xCoeff}x`;
        if (constTerm !== 0) res += `${constTerm > 0 ? '+' : ''}${constTerm}`;
        answer = res;

        explanation = `公式 (x+a)(x+b) = x^2+(a+b)x+ab を使います。x^2 + (${a}+${b})x + (${a}×${b}) = ${answer}`.replace(/\+-/g, '-');
        break;
    }
    case 'm2_expression_expansion_formula': {
        const a = randInt(2, 9);
        const type = randInt(1,3);
        if(type === 1) { // (x+a)^2
            text = `(x + ${a})^2 を展開しなさい。`;
            answer = `x^2+${2*a}x+${a*a}`;
            explanation = `公式 (x+a)^2 = x^2+2ax+a^2 を使います。答えは ${answer}。`;
        } else if (type === 2) { // (x-a)^2
            text = `(x - ${a})^2 を展開しなさい。`;
            answer = `x^2-${2*a}x+${a*a}`;
            explanation = `公式 (x-a)^2 = x^2-2ax+a^2 を使います。答えは ${answer}。`;
        } else { // (x+a)(x-a)
            text = `(x + ${a})(x - ${a}) を展開しなさい。`;
            answer = `x^2-${a*a}`;
            explanation = `公式 (x+a)(x-a) = x^2-a^2 を使います。答えは ${answer}。`;
        }
        break;
    }
    case 'm2_angle_problems': {
        const sides = randInt(5, 8); // 5角形から8角形
        const totalInteriorAngle = (sides - 2) * 180;
        const angles = [];
        let sum = 0;
        for(let i=0; i<sides-1; i++) {
            const angle = randInt(Math.floor(totalInteriorAngle / sides * 0.8), Math.floor(totalInteriorAngle / sides * 1.2));
            angles.push(angle);
            sum += angle;
        }
        const x = totalInteriorAngle - sum;

        if (x <= 40 || x >= 180) { // あまりに変な角度にならないように再生成
            return generateM2Question(topic);
        }

        text = `図の${sides}角形の内角xの大きさを求めなさい。`;
        answer = x.toString();
        explanation = `${sides}角形の内角の和は ( ${sides} - 2 ) × 180° = ${totalInteriorAngle}° です。他の角の合計は ${sum}° なので、x = ${totalInteriorAngle} - ${sum} = ${x}° となります。`;
        
        const R = 75;
        const svgWidth = 240, svgHeight = 180;
        const cx = svgWidth / 2, cy = svgHeight / 2;
        const points: string[] = [];
        for (let i = 0; i < sides; i++) {
          const angle = (2 * Math.PI / sides) * i - Math.PI/2;
          const px = cx + R * Math.cos(angle) + randInt(-3,3);
          const py = cy + R * Math.sin(angle) + randInt(-3,3);
          points.push(`${px},${py}`);
        }

        figure = React.createElement('svg', { width: svgWidth, height: svgHeight, viewBox: `0 0 ${svgWidth} ${svgHeight}` },
            React.createElement('polygon', { points: points.join(' '), fill: "rgba(80, 160, 240, 0.3)", stroke: "#334155", strokeWidth: "2" }),
            React.createElement('text', { x: parseFloat(points[sides - 1].split(',')[0]) - 15, y: parseFloat(points[sides - 1].split(',')[1]), fontSize: "16", dominantBaseline: "middle" }, 'x°'),
            ...angles.slice(0, 3).map((angle, i) => { // 描画は3つまで
                const p = points[i].split(',');
                return React.createElement('text', { key: i, x: parseFloat(p[0]), y: parseFloat(p[1]), fontSize: "12" }, `${angle}°`);
            })
        );
        break;
    }
    case 'm2_proof_fill_in_the_blank': {
        const conditions = [
            {
                text_template: "「[ ]がそれぞれ等しい」",
                answer: "3組の辺",
            },
            {
                text_template: "「2組の辺と[ ]がそれぞれ等しい」",
                answer: "その間の角",
            },
            {
                text_template: "「1組の辺と[ ]がそれぞれ等しい」",
                answer: "その両端の角",
            },
        ];
        const chosen = conditions[randInt(0, conditions.length - 1)];

        text = `三角形の合同条件の一つである${chosen.text_template}の、[ ]にあてはまる言葉を答えなさい。`;
        answer = chosen.answer;
        explanation = `三角形の合同条件は、「3組の辺がそれぞれ等しい」「2組の辺とその間の角がそれぞれ等しい」「1組の辺とその両端の角がそれぞれ等しい」の3つです。この問題の答えは「${chosen.answer}」です。`;
        break;
    }
    default:
      return { text: `「${topic.name}」の問題は準備中です。`, answer: '', explanation: '' };
  }
  return { text, answer, explanation, figure };
};
