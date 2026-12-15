import { brand } from '../../data/medicalPositioning';

export type Message = {role:'assistant'|'user';content:string};
export type Reply = {reply:string;reported:boolean;suggestions:string[];askLead:boolean;remaining:number};
export type Links = {tel:string;sms:string;mailto:string};
export type LeadResult = {ok:boolean;delivered:'email'|'failed';fallback:Links};
export const contacts:Links={tel:brand.dial,sms:brand.dial.replace('tel:','sms:'),mailto:'mailto:'+brand.email};
export const starters = [
  ['병원 홍보','블로그에 어떤 이야기를 담을까요?'],
  ['홈페이지 제작','홈페이지를 어디부터 바꿀까요?'],
  ['개원·운영','개원 전에 무엇부터 준비할까요?'],
  ['병원 업무 AX','AI로 어떤 업무를 줄일 수 있나요?'],
  ['무료 온라인 진단','무료 진단은 무엇을 살펴보나요?'],
  ['비용·일정','비용과 기간은 어떻게 정하나요?']
];
export const failures:Record<number,string> = {
  0:'인터넷 연결을 확인해 주세요.',
  400:'질문을 1,500자 이내로 줄여 다시 보내 주세요.',
  429:'AI 상담 요청 한도에 도달했습니다. 잠시 후 다시 시도하거나 전화·문자로 문의해 주세요.',
  503:'AI 상담을 준비 중입니다. 급하시면 전화·문자로 문의해 주세요.',
  500:'지금 답변을 받지 못했습니다. 다시 한 번 보내 주시거나 전화로 문의해 주세요.'
};
export const chatKey='ls-ai-consult-chat';
export function recent(messages:Message[]) {
  const result:Message[]=[];
  let left=4000;
  for (const m of messages.slice(-10).reverse()) {
    if (m.content.length>left) break;
    left-=m.content.length;
    result.unshift(m);
  }
  return result;
}
export async function post<T>(route:'lead'|'ai-consult',body:object):Promise<T> {
  if (!navigator.onLine) throw 0;
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),30000);
  try {
    const response=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(body),signal:controller.signal});
    if (!response.ok) throw response.status;
    return await response.json();
  } finally {clearTimeout(timer)}
}
