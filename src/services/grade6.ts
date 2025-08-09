import React from 'react';
import type { Topic, Question } from '../types';
import { randInt, gcd } from './utils';

const generateFractionPair = () => {
    const d1 = randInt(2, 9);
    let d2 = randInt(2, 9);
    while (d1 === d2 || gcd(d1, d2) !== 1) d2 = randInt(2, 9);
    const n1 = randInt(1, d1 - 1);
    const n2 = randInt(1, d2 - 1);
    return { n1, d1, n2, d2 };
}

export const generateG6Question = (topic: Topic): Omit<Question, 'id'> => {
  let text = '';
  let answer = '';
  let explanation = '';
  let figure: React.ReactNode | undefined = undefined;

  switch (topic.id) {
    case 'g6_fractions_addition': {
        const { n1, d1, n2, d2 } = generateFractionPair();
        text = `${n1}/${d1} + ${n2}/${d2} = ?`;
        const lcm = (d1 * d2) / gcd(d1, d2);
        const num = (n1 * (lcm/d1)) + (n2 * (lcm/d2));
        const common = gcd(num, lcm);
        answer = `${num/common}/${lcm/common}`;
        explanation = `通分して計算します。分母を${lcm}に揃えると、${n1*lcm/d1}/${lcm} + ${n2*lcm/d2}/${lcm} = ${num}/${lcm}。約分して ${answer}。`;
        break;
    }
    case 'g6_fractions_subtraction': {
        const { n1, d1, n2, d2 } = generateFractionPair();
        const val1 = n1/d1;
        const val2 = n2/d2;
        const [bigN, smallN, bigD, smallD] = val1 > val2 ? [n1, n2, d1, d2] : [n2, n1, d2, d1];
        text = `${bigN}/${bigD} - ${smallN}/${smallD} = ?`;
        const lcm = (bigD * smallD) / gcd(bigD, smallD);
        const num = (bigN * (lcm/bigD)) - (smallN * (lcm/smallD));
        const common = gcd(num, lcm);
        answer = num === 0 ? '0' : `${num/common}/${lcm/common}`;
        explanation = `通分して計算します。分母を${lcm}に揃えると、${bigN*lcm/bigD}/${lcm} - ${smallN*lcm/smallD}/${lcm} = ${num}/${lcm}。約分して ${answer}。`;
        break;
    }
    case 'g6_fractions_multiplication': {
        const d1 = randInt(2, 9);
        const n1 = randInt(1, 9);
        const d2 = randInt(2, 9);
        const n2 = randInt(1, 9);
        text = `${n1}/${d1} × ${n2}/${d2} = ?`;
        const num = n1 * n2;
        const den = d1 * d2;
        const common = gcd(num, den);
        answer = den/common === 1 ? (num/common).toString() : `${num/common}/${den/common}`;
        explanation = `分子同士、分母同士をかけます。(${n1}×${n2})/(${d1}×${d2})=${num}/${den}。約分して ${answer}。`;
        break;
    }
    case 'g6_fractions_division': {
        const d1 = randInt(2, 9);
        const n1 = randInt(1, 9);
        const d2 = randInt(2, 9);
        const n2 = randInt(1, 9);
        text = `${n1}/${d1} ÷ ${n2}/${d2} = ?`;
        const num = n1 * d2;
        const den = d1 * n2;
        const common = gcd(num, den);
        answer = den/common === 1 ? (num/common).toString() : `${num/common}/${den/common}`;
        explanation = `わる数の分母と分子を入れ替えてかけ算します。${n1}/${d1} × ${d2}/${n2}。計算して ${answer}。`;
        break;
    }
    case 'g6_speed': {
        const time = randInt(2, 5);
        const distance = randInt(10, 50) * time;
        text = `${time}時間で${distance}km進むと、時速何kmですか？`;
        answer = (distance / time).toString();
        explanation = `速さ = 距離 ÷ 時間。 ${distance} ÷ ${time} = ${answer}km/時。`;
        break;
    }
    case 'g6_time': {
        const speed = randInt(40, 120);
        const time = randInt(2, 5);
        const distance = speed * time;
        text = `時速${speed}kmで${distance}km進むと、何時間かかりますか？`;
        answer = time.toString();
        explanation = `時間 = 距離 ÷ 速さ。 ${distance} ÷ ${speed} = ${answer}時間。`;
        break;
    }
    case 'g6_distance': {
        const speed = randInt(40, 120);
        const time = randInt(2, 5);
        const distance = speed * time;
        text = `時速${speed}kmで${time}時間進むと、何km進みますか？`;
        answer = distance.toString();
        explanation = `距離 = 速さ × 時間。 ${speed} × ${time} = ${answer}km。`;
        break;
    }
    case 'g6_ratios': {
        const a = randInt(1, 5);
        const b = randInt(1, 5);
        const mult = randInt(2, 5);
        if (Math.random() > 0.5) {
            text = `${a}:${b} = x:${b*mult} のとき、xは？`;
            answer = (a * mult).toString();
            explanation = `比の後の数が${mult}倍されているので、前の数も${mult}倍します。${a} × ${mult} = ${answer}。`;
        } else {
            text = `${a*mult}:${b*mult} の比を最も簡単な整数の比にしなさい。(A:Bの形で)`;
            answer = `${a}:${b}`;
            explanation = `両方の数を最大公約数でわります。${a*mult}と${b*mult}を${gcd(a*mult, b*mult)}でわると ${a}:${b}。`;
        }
        break;
    }
    case 'g6_per_unit_quantity': {
        const unitPrice = randInt(10, 100);
        const quantity = randInt(2, 9);
        const totalPrice = unitPrice * quantity;
        text = `${quantity}個で${totalPrice}円のお菓子があります。1個あたり何円ですか？`;
        answer = unitPrice.toString();
        explanation = `合計金額 ÷ 個数 で1個あたりの値段を求めます。${totalPrice} ÷ ${quantity} = ${answer}円。`;
        break;
    }
    case 'g6_circle_area': {
        const radius = randInt(2, 10);
        text = `図の円の面積を求めなさい。(円周率は3.14とする)`;
        answer = (radius * radius * 3.14).toString();
        explanation = `円の面積 = 半径 × 半径 × 3.14。 ${radius} × ${radius} × 3.14 = ${answer}cm²。`;
        
        const svgSize = 180;
        const R = 75;
        const cx = svgSize / 2, cy = svgSize / 2;
        figure = React.createElement('svg', { width: svgSize, height: svgSize, viewBox: `0 0 ${svgSize} ${svgSize}` },
            React.createElement('circle', {
                cx: cx, cy: cy, r: R,
                fill: "rgba(80, 160, 240, 0.3)",
                stroke: "#334155",
                strokeWidth: "2"
            }),
            React.createElement('line', {
                x1: cx, y1: cy, x2: cx + R, y2: cy,
                stroke: "#f59e0b",
                strokeWidth: "2"
            }),
            React.createElement('text', {
                x: cx + R/2, y: cy - 8,
                fontSize: "16",
                textAnchor: "middle",
                fill: "#f59e0b"
            }, `${radius}cm`)
        );
        break;
    }
    default:
      return { text: `「${topic.name}」の問題は準備中です。`, answer: '', explanation: '' };
  }
  return { text, answer, explanation, figure };
};
