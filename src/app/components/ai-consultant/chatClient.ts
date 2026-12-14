import { brand } from '../../data/medicalPositioning';

export type Message = {role:'assistant'|'user';content:string};
export type Reply = {reply:string;suggestions:string[];askLead:boolean;remaining:number};
export type Links = {tel:string;sms:string;mailto:string};
export type LeadResult = {ok:boolean;delivered:'email'|'logged';fallback:Links};
export const contacts:Links={tel:brand.dial,sms:brand.dial.replace('tel:','sms:'),mailto:'mailto:'+brand.email};
export const starters = [
  ['병의원 홍보·온라인 무료 진단','의원을 운영하고 있습니다. 블로그·플레이스 노출과 홈페이지를 무료로 진단받고 싶습니다.'],
  ['암요양·한방병원 컨설팅','암요양·한방병원의 개원 준비와 업무 개선을 위한 컨설팅을 검토하고 있습니다.'],
  ['병원 홈페이지·AI(AX) 솔루션 개발','병원 홈페이지 제작이나 병원 업무 AI 전환(AX)을 검토하고 있습니다.'],
  ['비용·진행 기간 문의','컨설팅 비용과 진행 기간이 궁금합니다.']
];
export const failures:Record<number,string> = {
  0:'인터넷 연결을 확인해 주세요.',
  400:'질문을 1,500자 이내로 줄여 다시 보내 주세요.',
  429:'오늘 AI 상담 가능 횟수를 다 썼습니다. 내일 다시 이용하시거나, 지금 바로 전화·문자로 문의하실 수 있습니다.',
  503:'AI 상담을 준비 중입니다. 급하시면 전화·문자로 문의해 주세요.',
  500:'지금 답변을 받지 못했습니다. 다시 한 번 보내 주시거나 전화로 문의해 주세요.'
};
export const chatKey='ls-ai-consult-chat';
export const hintKey='ls-ai-consult-hint';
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
  const timer=setTimeout(()=>controller.abort(),25000);
  try {
    const response=await fetch('/api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(body),signal:controller.signal});
    if (!response.ok) throw response.status;
    return await response.json();
  } finally {clearTimeout(timer)}
}
