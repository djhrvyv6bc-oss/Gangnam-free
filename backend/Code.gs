/**
 * 무료 4일 홍보 신청서 수신기 (Google Apps Script)
 * - 처음 한 번 setup 실행 → '강남맛집 무료 4일 신청서' 구글 시트가 만들어짐
 * - 신청이 들어오면 그 시트에 한 줄씩 저장
 * - 스크립트 속성에 NOTION_TOKEN, NOTION_DB_ID 가 있으면 노션 DB에도 자동 추가
 */
var SHEET_NAME = '신청서';
var HEADERS = ['접수시각','가게 이름','업종','담당자','연락처','지역','링크','메모','유입경로','캠페인','게시글','노션 저장','상태','상담 메모','최근 연락일'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents || '{}');
    if (!d.store || !d.phone) return out_({ok:false, error:'missing'});
    var notion = '';
    try { notion = sendToNotion_(d); } catch (err) { notion = '실패: ' + err; }
    sheet_().appendRow([new Date(), d.store, d.type, d.name, "'" + d.phone, d.region, d.link, d.memo,
                        d.source, d.campaign, d.post, notion, '신규']);
    return out_({ok:true});
  } finally { lock.releaseLock(); }
}

function doGet() { return out_({ok:true, service:'funnel'}); }

function setup() {
  var ss = SpreadsheetApp.create('강남맛집 무료 4일 신청서');
  PropertiesService.getScriptProperties().setProperty('SHEET_ID', ss.getId());
  sheet_();
  Logger.log('시트 만들어짐: ' + ss.getUrl());
}

function sheet_() {
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  var ss = SpreadsheetApp.openById(id);
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) { sh.appendRow(HEADERS); sh.setFrozenRows(1); }
  return sh;
}

function sendToNotion_(d) {
  var p = PropertiesService.getScriptProperties();
  var token = p.getProperty('NOTION_TOKEN'), db = p.getProperty('NOTION_DB_ID');
  if (!token || !db) return '미연결';
  var t = function (s) { return [{text:{content:String(s || '').slice(0, 1900)}}]; };
  var body = {
    parent: {database_id: db},
    properties: {
      '가게 이름': {title: t(d.store)},
      '업종': {select: {name: String(d.type || '기타').slice(0, 90).replace(/,/g, ' ')}},
      '연락처': {phone_number: d.phone || null},
      '담당자': {rich_text: t(d.name)},
      '지역': {rich_text: t(d.region)},
      '링크': {url: d.link || null},
      '메모': {rich_text: t(d.memo)},
      '유입경로': {select: {name: d.source || 'direct'}},
      '상태': {select: {name: '신규'}}
    }
  };
  var res = UrlFetchApp.fetch('https://api.notion.com/v1/pages', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: {'Authorization': 'Bearer ' + token, 'Notion-Version': '2022-06-28'},
    payload: JSON.stringify(body)
  });
  return res.getResponseCode() === 200 ? '완료' : '실패 ' + res.getResponseCode() + ' ' + res.getContentText().slice(0, 200);
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
