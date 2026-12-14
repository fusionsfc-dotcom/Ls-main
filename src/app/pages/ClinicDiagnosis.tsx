import { useEffect } from 'react';
import { track } from '../conversions';
import { ActionLink, MedicalSEO, PageHero, SectionHeading } from '../components/medical/MedicalUI';
import { Inquiry, DiagnosisActions } from '../components/Inquiry';

export function ClinicDiagnosis() {
  useEffect(()=>{ track('clinic_landing_view'); },[]);
  return <div className="med-site clinic-service">
    <MedicalSEO title="병의원 홍보·무료 온라인 진단" description="병의원의 검색 노출, 플레이스, 블로그, 홈페이지 상태를 무료로 진단합니다." path="/clinic" />
    <PageHero eyebrow="병의원 홍보" title={<>우리 병원, <br/><span>검색에서 어떻게 보일까요?</span></>}
      text="병의원이 공개한 정보를 바탕으로 검색 결과부터 진료 안내와 예약 절차까지 무료로 살펴봅니다.">
      <DiagnosisActions local/>
      <a className="med-text-link" href="#examples">진료과별 점검 예시 보기 ↓</a>
      <p className="med-note">검색 순위는 보장하지 않습니다.</p>
    </PageHero>
    <section id="examples" className="med-section">
      <div className="med-wrap">
        <SectionHeading eyebrow="진료과별 점검 예시" title="환자가 예약하기까지 어디에서 어려움을 겪을까요?"
          text="환자가 플레이스·지도에서 의원을 찾고 진료 안내를 읽은 뒤 문의하거나 예약하기까지, 어느 단계에서 멈추는지 살펴봅니다." />
        <dl className="local-examples">
          <dt>정형외과</dt><dd>지도에는 진료 중인데 접수가 끝났다면, 진료 종료와 접수 마감 시각을 나눠 적고 당일 접수 문의 전화를 연결합니다.</dd>
          <dt>재활의학과</dt><dd>치료실 사진을 봐도 처음에 어디로 가야 할지 모른다면, 주차장부터 접수처까지의 길과 초진 예약 방법을 함께 안내합니다.</dd>
          <dt>성형외과</dt><dd>블로그에서 상담 방법을 찾다가 다시 검색해야 한다면, 진료 안내 바로 아래에 상담 신청 경로와 회신 시간을 표시합니다.</dd>
          <dt>일반 의원</dt><dd>리뷰에서 휴진일 문의가 반복된다면, 플레이스와 홈페이지의 휴진 공지를 대조하고 예약 변경 창구를 함께 알립니다.</dd>
        </dl>
      </div>
    </section>
    <section id="diagnosis" className="med-section"><div className="med-wrap med-split">
      <SectionHeading eyebrow="병의원" title="무료 온라인 진단표 신청"
        text="검색 노출 상태, 플레이스·지도 정보, 블로그·콘텐츠, 홈페이지 안내와 예약 동선을 살펴보고 개선 우선순위를 정리해 드립니다. 확인 후 연락드리겠습니다." />
      <Inquiry fixed/>
    </div></section>
    <section className="med-section med-paper"><div className="med-wrap">
      <SectionHeading eyebrow="병의원 홍보 상담" title="온라인 진단 후 어떤 도움을 받을 수 있나요?">
        <ActionLink to="/contact?topic=marketing" secondary>홍보대행 문의</ActionLink>
      </SectionHeading>
      <p>블로그 콘텐츠 기획과 홈페이지 제작, 진료 안내와 예약 절차 개선을 상담할 수 있습니다.</p>
      <DiagnosisActions local/>
    </div></section>
  </div>;
}
