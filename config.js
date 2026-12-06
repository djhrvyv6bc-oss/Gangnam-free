// 신청서가 저장될 주소. 비어 있으면 '미리보기 모드'(실제 저장 안 됨).
// Google Apps Script 웹앱 주소(https://script.google.com/macros/s/.../exec)를 넣으면 실제로 저장됩니다.
window.FUNNEL_CONFIG = {
  endpoint: "https://script.google.com/macros/s/AKfycbxeRHI5FkLiLTbVXcU4_Zh39HA3FaQPBnKo0fMHPknw7cqRqGWfe7-XQs9HNxYPndU/exec",
  fallbackPhone: ""   // 전송 실패 시 안내할 번호 (선택)
};
