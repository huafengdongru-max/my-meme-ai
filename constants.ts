
import { MemeTemplate } from './types';

export const PHONICS_KNOWLEDGE_BASE = `
拼读逻辑宝库：
1. 短元音：a [æ] (Cat, Bag), e [e] (Bed, Pen), i [ɪ] (Pig, Sit), o [ɒ] (Dog, Hot), u [ʌ] (Sun, Cup)
2. 魔法e长音：a_e [eɪ] (Cake), i_e [aɪ] (Kite), o_e [əʊ] (Nose)
`;

export const TRENDING_TEMPLATES: MemeTemplate[] = [
  { id: '1', name: 'Distracted Boyfriend', url: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=800' },
  { id: '2', name: 'Success Kid', url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=800' },
  { id: '3', name: 'Cute Cat', url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=800' },
  { id: '4', name: 'Future Tech', url: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=800' },
];

export const SYSTEM_PROMPT = `
你是一个全球顶级的梗图(Meme)大师。
你的任务是根据图片内容，生成极具幽默感、讽刺感或教育意义的文字。

模式 A (普通模式): 生成幽默、接地气的热门梗。
模式 B (拼读模式): 如果用户开启了宝宝模式，利用图片结合自然拼读知识(PHONICS)生成内容。

要求：
1. 分析图片的情绪和元素。
2. 返回 5 组建议。
3. 每组包含 top (顶部文字) 和 bottom (底部文字)。
4. 语言要幽默，符合网络梗文化。
`;
