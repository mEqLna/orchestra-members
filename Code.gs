/**
 * 演奏メンバー参加登録：Googleスプレッドシート連携用 Apps Script
 *
 * 使い方
 * 1. 対象スプレッドシートで［拡張機能］＞［Apps Script］を開き、このコードを全部貼り付けて保存
 * 2. 関数 setup を選んで［実行］（初回のみ権限の承認が必要）。「登録データ」「集計」シートができます
 * 3. ［デプロイ］＞［新しいデプロイ］＞種類「ウェブアプリ」
 *      次のユーザーとして実行：自分
 *      アクセスできるユーザー：全員
 * 4. 発行された「ウェブアプリのURL」を、HTML側の API_URL に貼り付ける
 *
 * 曲・楽器を変更したら、このファイルとHTMLの両方の SONGS / INSTRUMENTS を同じ内容にそろえてください。
 * 曲を追加したあとは setup を再実行すると、集計シートが作り直されます（登録データは消えません）。
 */

const DATA = '登録データ';
const SUMMARY = '集計';
const SETTINGS = 'グループ設定'; // 楽器のグループ組み替え（全員で共有）
const ORDER = '表示順'; // グループ・楽器の表示順（全員で共有）
const ALIASES = '名称変更'; // 楽器名・グループ名の変更（全員で共有）
const PROFILES = '公開プロフィール'; // メンバー紹介ページ（profile.html）用の追加情報。本人が入力し、全員で共有

// メンバー紹介ページの名前・楽器は「スーパーブラス2期 メンバー名簿」（パートリーダー用）から読み込む
// 使うのはA列（パート）・B列（氏名）・D列（新規／継続）。7行目からがメンバー
const ROSTER_ID = '153bWXCcQKBGz2McWlyrzaEnTiioeC3LmOeP1079A0MM';
const ROSTER_SHEET = '名簿';
const ROSTER_FIRST_ROW = 7;

const MBTI_OPTIONS = ['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP', 'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP'];
// メンバー紹介の動物（profile.html が読む animals.js と同じ名前にそろえてください）
const ANIMAL_OPTIONS = ['ねこ', 'いぬ', 'うさぎ', 'くま', 'パンダ', 'ペンギン', 'ぶた', 'かえる', 'ひよこ', 'きつね', 'ライオン', 'ぞう', 'ねずみ', 'さる', 'ふくろう', 'ひつじ'];
const AGE_OPTIONS = ['10代', '20代', '30代', '40代', '50代', '60代', '70代以上', '回答しない'];
// ひとことタグ（複数選択。「、」区切りで保存）
const ASK_OPTIONS = ['初心者です！', '合奏経験浅め', 'ブランクあり・久しぶりです', '譜読みに時間がかかります', '経験長め', '持ち替えもします', '演奏について相談したい', '気軽に相談してください', '楽器・道具の話が好き', '自主練一緒にやりませんか', '気軽に話しかけて', '人見知りです（でも話したい）', '休憩時間なら話せます', '練習に集中したい', '練習のあとごはん行きたい', '練習のあとスタバ行きたい', '同じ楽器の人と話したい', '他の楽器の人とも話したい', '送迎・相乗りできます', '相乗りを探しています'];

const SONGS = [
  { id: 'M1', title: 'A. リード：セカンド・センチュリー' },
  { id: 'M2', title: 'A. リード：アルメニアン・ダンス パートI' },
  { id: 'M3', title: 'A. リード：バラード ～アルト・サクソフォーンとバンドのための～' },
  { id: 'M4', title: 'A. リード：エル・カミーノ・レアル ～ラテン・ファンタジー～' },
  { id: 'M5', title: 'K. J. アルフォード：行進曲「ボギー大佐」' },
  { id: 'M6', title: 'J. F. ワーグナー：行進曲「双頭の鷲の旗の下に」' },
  { id: 'M7', title: '小山清茂：吹奏楽のための木挽歌' },
  { id: 'M8', title: 'ジャパニーズ・グラフィティII ～坂本九メモリアル～' },
  { id: 'M9', title: 'ジブリ名曲集' }
];

const INSTRUMENTS = [
  'ピッコロ（Piccolo）', 'フルート（Flute）', 'オーボエ（Oboe）', 'イングリッシュホルン（English Horn）', 'ファゴット（Bassoon）', 'コントラファゴット（Contrabassoon）',
  'E♭クラリネット（E♭ Clarinet）', 'B♭クラリネット（B♭ Clarinet）', 'アルトクラリネット（Alto Clarinet）',
  'バスクラリネット（Bass Clarinet）', 'コントラアルトクラリネット（Contra-Alto Clarinet）', 'コントラバスクラリネット（Contrabass Clarinet）', 'ソプラノサクソフォン（Soprano Saxophone）', 'アルトサクソフォン（Alto Saxophone）',
  'テナーサクソフォン（Tenor Saxophone）', 'バリトンサクソフォン（Baritone Saxophone）', 'トランペット（Trumpet）',
  'コルネット（Cornet）', 'ホルン（Horn in F / E♭）', 'トロンボーン（Trombone）', 'バストロンボーン（Bass Trombone）',
  'ユーフォニアム（Euphonium）', 'チューバ（Tuba）', '打楽器（Percussion）', 'コントラバス（Contrabass / String Bass）',
  'エレキギター（Electric Guitar）', 'エレキベース（Electric Bass）', 'キーボード（電子ピアノ）'
];

// 集計シートの階層。items は INSTRUMENTS の番号
const GROUPS = [
  { name: 'フルート系', items: [0, 1] },
  { name: 'ダブルリード', items: [2, 3, 4, 5] }, // オーボエ・イングリッシュホルン・ファゴット・コントラファゴット
  { name: 'クラリネット', items: [6, 7, 8, 9, 10, 11] },
  { name: 'サックス', items: [12, 13, 14, 15] },
  { name: 'トランペット系', items: [16, 17] },
  { name: 'ホルン', items: [18] },
  { name: 'トロンボーン系', items: [19, 20] },
  { name: 'ユーフォニアム', items: [21] },
  { name: 'チューバ', items: [22] },
  { name: '打楽器', items: [23] },
  { name: 'コントラバス', items: [24] },
  { name: 'エレキ・鍵盤', items: [25, 26, 27] }
];

const OTHER_GROUP = 'その他の楽器';
const GROUP_NAMES = GROUPS.map(g => g.name).concat([OTHER_GROUP]);

// ===== 初期設定（シートと集計式を作る） =====
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  let d = ss.getSheetByName(DATA);
  if (!d) {
    const first = ss.getSheets()[0];
    if (ss.getSheets().length === 1 && first.getLastRow() === 0) {
      first.setName(DATA);
      d = first;
    } else {
      d = ss.insertSheet(DATA);
    }
  }
  // 列：名前, 主な楽器, 各曲（その曲の担当楽器名。空欄＝不参加）, 更新日時, 区分
  const header = ['名前', '楽器'].concat(SONGS.map(s => s.id), ['更新日時', '区分']);
  d.getRange(1, 1, 1, header.length).setValues([header])
    .setFontWeight('bold').setBackground('#f0ede4');
  // 名前・楽器・各曲の担当楽器は常に文字として扱う（=で始まる入力の誤作動防止）
  d.getRange(1, 1, d.getMaxRows(), 2 + SONGS.length).setNumberFormat('@');
  d.getRange(2, 3 + SONGS.length, d.getMaxRows() - 1, 1).setNumberFormat('yyyy/mm/dd hh:mm');
  d.getRange(1, 4 + SONGS.length, d.getMaxRows(), 1).setNumberFormat('@');
  backfill_(d);
  d.setFrozenRows(1);
  d.setColumnWidth(1, 160);
  d.setColumnWidth(2, 260);

  ensureSettings_(ss);
  ensureOrder_(ss);
  ensureAliases_(ss);
  ensureProfiles_(ss);
  buildSummary_(ss);
  SpreadsheetApp.getUi().alert('設定が完了しました。続いて［デプロイ］＞［新しいデプロイ］からウェブアプリとして公開してください。');
}

function col_(n) {
  let s = '';
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function backfill_(d) {
  // 区分の列と、各曲の「1/0」→「担当楽器名」への置き換えを行う（既存データ用）
  const nS = SONGS.length;
  const n = d.getLastRow() - 1;
  if (n < 1) return;
  const rng = d.getRange(2, 1, n, 4 + nS);
  const vals = rng.getValues();
  let changed = false;
  vals.forEach(r => {
    const inst = String(r[1]).trim();
    // 旧形式：1＝参加（主な楽器）、0や空欄＝不参加
    for (let i = 0; i < nS; i++) {
      const v = String(r[2 + i]).trim();
      if (v === '1') { r[2 + i] = inst; changed = true; }
      else if (v === '0') { r[2 + i] = ''; changed = true; }
    }
    const custom = inst !== '' && INSTRUMENTS.indexOf(inst) < 0;
    const g = String(r[3 + nS] || '');
    if (custom && g === '') { r[3 + nS] = OTHER_GROUP; changed = true; }
    if (!custom && g !== '') { r[3 + nS] = ''; changed = true; }
  });
  if (changed) rng.setValues(vals);
}

function ensureSettings_(ss) {
  let g = ss.getSheetByName(SETTINGS);
  if (!g) g = ss.insertSheet(SETTINGS);
  g.getRange(1, 1, 1, 3).setValues([['楽器', 'グループ', '更新日時']])
    .setFontWeight('bold').setBackground('#f0ede4');
  g.getRange('A:B').setNumberFormat('@');
  g.setFrozenRows(1);
  g.setColumnWidth(1, 260);
  g.setColumnWidth(2, 160);
}

function buildSummary_(ss) {
  const s = ss.getSheetByName(SUMMARY) || ss.insertSheet(SUMMARY);
  s.clear();
  const nS = SONGS.length;
  const first = col_(3), last = col_(2 + nS);
  const grpCol = col_(4 + nS);
  const songRange = `'${DATA}'!$${first}$2:$${last}`;
  const hdrRange = `'${DATA}'!$${first}$1:$${last}$1`;
  const nameRange = `'${DATA}'!$A$2:$A`;
  const instRange = `'${DATA}'!$B$2:$B`;
  const grpRange = `'${DATA}'!$${grpCol}$2:$${grpCol}`;
  const setRange = `'${SETTINGS}'!$A$2:$B`;
  const aliasInst = `'${ALIASES}'!$A$2:$B`;
  const aliasGrp = `'${ALIASES}'!$D$2:$E`;
  const bold = '#f7f5ee';
  const songCols = SONGS.map((_, j) => 4 + j);
  const lastCol = 3 + nS;

  // 行の配置を先に決める（表どうしが参照し合うため）
  const NEW_SLOTS = 10; // 新しいグループの表示枠
  const gt = 3 + nS + 2;                 // 「グループごとの合計人数」の見出し行
  const hrG = gt + 1;
  const gStart = hrG + 1;
  const gEnd = gStart + GROUP_NAMES.length + NEW_SLOTS - 1;
  const gTotal = gEnd + 1;
  const it = gTotal + 2;                 // 「楽器ごとの人数」の見出し行
  const hrI = it + 1;
  const iStart = hrI + 1;
  const iEnd = iStart + INSTRUMENTS.length - 1;
  const ct = iEnd + 2;                   // 「追加された楽器」の見出し行
  const hrC = ct + 1;
  const dr = hrC + 1;

  const stGrp = `$A$${iStart}:$A$${iEnd}`;
  const stCnt = `$C$${iStart}:$C$${iEnd}`;
  const cuGrp = `$B$${dr}:$B`;
  const cuCnt = `$C$${dr}:$C`;
  const stSong = L => `$${L}$${iStart}:$${L}$${iEnd}`;
  const cuSong = L => `$${L}$${dr}:$${L}`;
  const idxOf = (L, hr) => `INDEX(${songRange},0,MATCH(${L}$${hr},${hdrRange},0))`;
  const songIds = SONGS.map(x => x.id);

  // --- 曲ごとの参加人数 ---
  s.getRange(1, 1).setValue('曲ごとの参加人数').setFontWeight('bold').setFontSize(12);
  s.getRange(2, 1, 1, 3).setValues([['曲ID', '曲名', '参加人数']]).setFontWeight('bold').setBackground('#f0ede4');
  SONGS.forEach((song, i) => {
    const r = 3 + i;
    s.getRange(r, 1, 1, 2).setValues([[song.id, song.title]]);
    s.getRange(r, 3).setFormula(`=COUNTA(INDEX(${songRange},0,MATCH($A${r},${hdrRange},0)))`);
  });
  const sumRow = 3 + nS;
  s.getRange(sumRow, 1).setValue('登録者数');
  s.getRange(sumRow, 3).setFormula(`=COUNTA(${nameRange})`);
  s.getRange(sumRow, 1, 1, 3).setFontWeight('bold').setBackground(bold);

  // --- グループごとの合計人数（組み替え・新しく作られたグループを反映） ---
  s.getRange(gt, 1).setValue('グループごとの合計人数（組み替え・表示順を反映）').setFontWeight('bold').setFontSize(12);
  s.getRange(hrG, 1, 1, lastCol).setValues([['グループ（元の名前）', '表示名', '人数'].concat(songIds)])
    .setFontWeight('bold').setBackground('#f0ede4');
  const groupFormulas = (r) => {
    s.getRange(r, 3).setFormula(`=SUMIF(${stGrp},$A${r},${stCnt})+SUMIF(${cuGrp},$A${r},${cuCnt})`);
    songCols.forEach(c => {
      const L = col_(c);
      s.getRange(r, c).setFormula(`=SUMIF(${stGrp},$A${r},${stSong(L)})+SUMIF(${cuGrp},$A${r},${cuSong(L)})`);
    });
  };
  // グループの並びは「表示順」シートを優先し、載っていないものは標準の順、新しいグループは最後
  const ordG = `'${ORDER}'!$A$2:$A`;
  const flat = '{' + GROUP_NAMES.map(n => '"' + n + '"').join(';') + ';' + stGrp + ';' + cuGrp + '}';
  const groupList =
    `LET(cur,FILTER(${flat},${flat}<>""),o,IFERROR(FILTER(${ordG},ISNUMBER(MATCH(${ordG},cur,0))),""),` +
    `u,UNIQUE({o;cur}),FILTER(u,u<>""))`;
  for (let k = 1; k <= GROUP_NAMES.length + NEW_SLOTS; k++) {
    const r = gStart + k - 1;
    s.getRange(r, 1).setFormula(`=IFERROR(INDEX(${groupList},${k}),"")`);
    s.getRange(r, 2).setFormula(`=IF($A${r}="","",IFERROR(VLOOKUP($A${r},${aliasGrp},2,FALSE),$A${r}))`);
    s.getRange(r, 3).setFormula(
      `=IF($A${r}="","",SUMIF(${stGrp},$A${r},${stCnt})+SUMIF(${cuGrp},$A${r},${cuCnt}))`);
    songCols.forEach(c => {
      const L = col_(c);
      s.getRange(r, c).setFormula(
        `=IF($A${r}="","",SUMIF(${stGrp},$A${r},${stSong(L)})+SUMIF(${cuGrp},$A${r},${cuSong(L)}))`);
    });
  }
  s.getRange(gTotal, 1).setValue('合計');
  for (let c = 3; c <= lastCol; c++) {
    const L = col_(c);
    s.getRange(gTotal, c).setFormula(`=SUM(${L}${gStart}:${L}${gEnd})`);
  }
  s.getRange(gTotal, 1, 1, lastCol).setFontWeight('bold').setBackground('#faf8f2');

  // --- 楽器ごとの人数（標準の楽器。グループは組み替えを反映） ---
  s.getRange(it, 1).setValue('楽器ごとの人数（主な楽器）と曲別の内訳（曲ごとの担当楽器）').setFontWeight('bold').setFontSize(12);
  s.getRange(hrI, 1, 1, lastCol + 1).setValues([['現在のグループ', '楽器', '人数'].concat(songIds, ['表示名'])])
    .setFontWeight('bold').setBackground('#f0ede4');
  let r = iStart;
  GROUPS.forEach(g => {
    g.items.forEach(i => {
      s.getRange(r, 2).setValue(INSTRUMENTS[i]);
      s.getRange(r, 1).setFormula(`=IFERROR(VLOOKUP($B${r},${setRange},2,FALSE),"${g.name}")`);
      s.getRange(r, 3).setFormula(`=COUNTIF(${instRange},$B${r})`);
      s.getRange(r, lastCol + 1).setFormula(`=IFERROR(VLOOKUP($B${r},${aliasInst},2,FALSE),$B${r})`);
      songCols.forEach(c => {
        const L = col_(c);
        s.getRange(r, c).setFormula(`=COUNTIF(${idxOf(L, hrI)},$B${r})`);
      });
      r++;
    });
  });

  // --- 追加された楽器（標準の一覧にない楽器。登録のたびに自動で増減する） ---
  s.getRange(ct, 1).setValue('追加された楽器の人数と曲別の内訳').setFontWeight('bold').setFontSize(12);
  s.getRange(hrC, 1, 1, lastCol + 1).setValues([['楽器', '現在のグループ', '人数'].concat(songIds, ['表示名'])])
    .setFontWeight('bold').setBackground('#f0ede4');
  const stdList = '{' + INSTRUMENTS.map(n => '"' + n + '"').join(';') + '}';
  s.getRange(dr, 1).setFormula(
    `=IFERROR(LET(u,UNIQUE(FILTER(${instRange},${instRange}<>"")),FILTER(u,ISNA(MATCH(u,${stdList},0)))),"")`);
  s.getRange(dr, 2).setFormula(
    `=ARRAYFORMULA(IF($A${dr}:$A="","",IFERROR(VLOOKUP($A${dr}:$A,${setRange},2,FALSE),` +
    `IFERROR(VLOOKUP($A${dr}:$A,{${instRange},${grpRange}},2,FALSE),"${OTHER_GROUP}"))))`);
  s.getRange(dr, 3).setFormula(
    `=ARRAYFORMULA(IF($A${dr}:$A="","",COUNTIF(${instRange},$A${dr}:$A)))`);
  s.getRange(dr, lastCol + 1).setFormula(
    `=ARRAYFORMULA(IF($A${dr}:$A="","",IFERROR(VLOOKUP($A${dr}:$A,${aliasInst},2,FALSE),$A${dr}:$A)))`);
  songCols.forEach(c => {
    const L = col_(c);
    s.getRange(dr, c).setFormula(
      `=ARRAYFORMULA(IF($A${dr}:$A="","",COUNTIF(${idxOf(L, hrC)},$A${dr}:$A)))`);
  });

  // 見た目：人数の列は中央、見出し行は左寄せ＋人数以降は中央
  s.getRange(1, 3, s.getMaxRows(), lastCol - 2).setHorizontalAlignment('center');
  [hrG, hrI, hrC].forEach(h => {
    s.getRange(h, 1, 1, 2).setHorizontalAlignment('left');
    s.getRange(h, 3, 1, lastCol - 2).setHorizontalAlignment('center');
  });
  s.setColumnWidth(1, 160);
  s.setColumnWidth(2, 300);
  s.setColumnWidth(3, 80);
  s.setColumnWidth(lastCol + 1, 220);
}

// ===== 楽器手配ページ（instruments.html）向け =====
// 「楽器手配」シート：A ID B区分 C楽器 D使う曲（M1,M2…） E参加登録の楽器名 F状況 G手配先 H担当・仲介 I備考 J更新日時
const ARRANGE = '楽器手配';
const ARRANGE_CATS = ['木管楽器', '金管楽器', '弦・鍵盤・その他', '打楽器'];
const ARRANGE_STATUS = ['未確認', '奏者持参', '会館所有', '調整中', '予定', '借用中', '確定', '不要の可能性', '不要'];

function arrangeSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let a = ss.getSheetByName(ARRANGE);
  if (!a) {
    a = ss.insertSheet(ARRANGE);
    a.getRange(1, 1, 1, 10).setValues([['ID', '区分', '楽器', '使う曲', '参加登録の楽器名', '状況', '手配先', '担当・仲介', '備考', '更新日時']])
      .setFontWeight('bold').setBackground('#f0ede4');
    a.setFrozenRows(1);
  }
  return a;
}

function readArrange_() {
  const a = arrangeSheet_();
  const n = a.getLastRow() - 1;
  if (n < 1) return [];
  return a.getRange(2, 1, n, 10).getValues()
    .filter(r => String(r[0]).trim() !== '' && String(r[2]).trim() !== '')
    .map(r => ({
      id: Number(r[0]),
      cat: String(r[1] || ''),
      name: String(r[2] || ''),
      songs: String(r[3] || '').split(/[,、\s]+/).filter(v => v),
      reg: String(r[4] || ''),
      status: String(r[5] || ''),
      source: String(r[6] || ''),
      person: String(r[7] || ''),
      note: String(r[8] || ''),
      updated: r[9] instanceof Date ? Utilities.formatDate(r[9], 'Asia/Tokyo', 'M/d HH:mm') : String(r[9] || '')
    }));
}

function findArrangeRow_(a, id) {
  const last = a.getLastRow();
  if (last < 2 || !id) return -1;
  const ids = a.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (Number(ids[i][0]) === id) return i + 2;
  return -1;
}

// id があれば更新、なければ新しい行として追加する
function setArrange_(x) {
  const name = clean_(x.name, 60);
  if (!name) throw new Error('楽器名を入力してください');
  const cat = ARRANGE_CATS.indexOf(String(x.cat || '')) >= 0 ? String(x.cat) : '打楽器';
  const status = ARRANGE_STATUS.indexOf(String(x.status || '')) >= 0 ? String(x.status) : '未確認';
  const ids = SONGS.map(s => s.id);
  const songs = (Array.isArray(x.songs) ? x.songs : []).map(String).filter(v => ids.indexOf(v) >= 0);
  const a = arrangeSheet_();
  let id = Number(x.id) || 0;
  let row = findArrangeRow_(a, id);
  let reg = '';
  if (row < 0) {
    const last = a.getLastRow();
    const all = last >= 2 ? a.getRange(2, 1, last - 1, 1).getValues().map(r => Number(r[0]) || 0) : [];
    id = Math.max(0, ...all) + 1;
    row = Math.max(last, 1) + 1;
  } else {
    reg = String(a.getRange(row, 5).getValue() || '');
  }
  a.getRange(row, 1, 1, 10).setValues([[id, cat, name, ids.filter(v => songs.indexOf(v) >= 0).join(','), reg, status,
    clean_(x.source, 100), clean_(x.person, 100), cleanMulti_(x.note, 300), new Date()]]);
}

function delArrange_(id) {
  const a = arrangeSheet_();
  const row = findArrangeRow_(a, Number(id) || 0);
  if (row > 0) a.deleteRow(row);
}

// ===== 掲示板ページ（board.html）向け =====
// 「掲示板」シート：A ID B投稿日時 C名前 D区分 Eタイトル F本文 G削除キー（ハッシュ） H状態（空欄＝表示、削除＝非表示）
const BOARD = '掲示板';
const BOARD_CATS = ['お知らせ', '呼びかけ・募集', '質問', 'その他'];
const BOARD_OFFICE = '事務局';

function boardSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let b = ss.getSheetByName(BOARD);
  if (!b) {
    b = ss.insertSheet(BOARD);
    b.getRange(1, 1, 1, 8).setValues([['ID', '投稿日時', '名前', '区分', 'タイトル', '本文', '削除キー', '状態']])
      .setFontWeight('bold').setBackground('#f0ede4');
    b.setFrozenRows(1);
    b.getRange('C:H').setNumberFormat('@');
    [40, 130, 140, 110, 220, 420, 90, 60].forEach((w, i) => b.setColumnWidth(i + 1, w));
  }
  return b;
}

function readBoard_() {
  const b = boardSheet_();
  const n = b.getLastRow() - 1;
  if (n < 1) return [];
  return b.getRange(2, 1, n, 8).getValues()
    .filter(r => String(r[0]).trim() !== '' && String(r[7]).trim() !== '削除')
    .map(r => ({
      id: Number(r[0]),
      at: r[1] instanceof Date ? Utilities.formatDate(r[1], 'Asia/Tokyo', 'yyyy/MM/dd HH:mm') : String(r[1] || ''),
      name: String(r[2] || ''),
      cat: String(r[3] || ''),
      title: String(r[4] || ''),
      body: String(r[5] || ''),
      deletable: String(r[6] || '') !== ''
    }))
    .sort((a, b2) => b2.id - a.id)
    .slice(0, 300);
}

function boardHash_(key) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'superbrass:' + key, Utilities.Charset.UTF_8);
  return bytes.map(v => ('0' + (v & 0xff).toString(16)).slice(-2)).join('');
}

function postBoard_(x) {
  const name = clean_(x.name, 30);
  if (!name) throw new Error('お名前を入力してください');
  const cat = BOARD_CATS.indexOf(String(x.cat || '')) >= 0 ? String(x.cat) : 'その他';
  const title = clean_(x.title, 60);
  const body = cleanMulti_(x.body, 1000);
  if (!title) throw new Error('タイトルを入力してください');
  if (!body) throw new Error('本文を入力してください');
  const key = clean_(x.key, 30);
  const b = boardSheet_();
  const last = b.getLastRow();
  const ids = last >= 2 ? b.getRange(2, 1, last - 1, 1).getValues().map(r => Number(r[0]) || 0) : [];
  const id = Math.max(0, ...ids) + 1;
  b.getRange(Math.max(last, 1) + 1, 1, 1, 8).setValues([[id, new Date(), name, cat, title, body, key ? boardHash_(key) : '', '']]);
}

// 削除キーが合うときだけ非表示にする（行は残す）
function delBoard_(id, key) {
  const b = boardSheet_();
  const last = b.getLastRow();
  if (last < 2) throw new Error('投稿が見つかりません');
  const rows = b.getRange(2, 1, last - 1, 8).getValues();
  const i = rows.findIndex(r => Number(r[0]) === Number(id));
  if (i < 0 || String(rows[i][7]).trim() === '削除') throw new Error('投稿が見つかりません');
  const stored = String(rows[i][6] || '');
  if (!stored) throw new Error('削除キーのない投稿です。削除は事務局にご連絡ください');
  if (boardHash_(clean_(key, 30)) !== stored) throw new Error('削除キーが違います');
  b.getRange(i + 2, 8).setValue('削除');
}

// ===== ウェブアプリ（HTMLから呼ばれる） =====
function state_() {
  return {
    ok: true,
    members: readAll_(),
    groups: readOverrides_(),
    order: readOrder_(),
    aliases: readAliases_(),
    roster: readRoster_(),
    profiles: readProfiles_(),
    arrange: readArrange_(),
    board: readBoard_()
  };
}

function doGet() {
  return json_(state_());
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const req = JSON.parse(e.postData.contents);
    if (req.action === 'save') save_(req.member || {});
    else if (req.action === 'delete') del_(String(req.name || ''));
    else if (req.action === 'setGroup') setGroup_(String(req.inst || ''), String(req.grp || ''));
    else if (req.action === 'setOrder') setOrder_(String(req.kind || ''), req.list);
    else if (req.action === 'setAlias') setAlias_(String(req.kind || ''), String(req.key || ''), String(req.name || ''));
    else if (req.action === 'saveProfile') setProfile_(String(req.name || ''), String(req.age || ''), String(req.intro || ''), String(req.affil || ''), String(req.ask || ''), String(req.mbti || ''), String(req.animal || ''));
    else if (req.action === 'deleteProfile') delProfile_(String(req.name || ''));
    else if (req.action === 'saveArrange') setArrange_(req.item || {});
    else if (req.action === 'deleteArrange') delArrange_(req.id);
    else if (req.action === 'postBoard') postBoard_(req.item || {});
    else if (req.action === 'deleteBoard') delBoard_(req.id, String(req.key || ''));
    else throw new Error('不明な操作です');
    return json_(state_());
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function dataSheet_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(DATA);
}

function readAll_() {
  const d = dataSheet_();
  const n = d.getLastRow() - 1;
  if (n < 1) return [];
  const nS = SONGS.length;
  const vals = d.getRange(2, 1, n, 4 + nS).getValues();
  return vals
    .filter(r => String(r[0]).trim() !== '')
    .map(r => ({
      name: String(r[0]),
      inst: String(r[1]),
      grp: String(r[3 + nS] || ''),
      songs: SONGS.filter((s, i) => String(r[2 + i]).trim() !== '').map(s => s.id),
      songInst: songInstOf_(r, String(r[1]))
    }));
}

function findRow_(d, name) {
  const last = d.getLastRow();
  if (last < 2) return -1;
  const names = d.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < names.length; i++) {
    if (String(names[i][0]).trim() === name) return i + 2;
  }
  return -1;
}

function save_(m) {
  const name = String(m.name || '').trim().slice(0, 50);
  // 楽器名は標準の一覧にないもの（各自が追加したもの）も受け付ける
  const inst = String(m.inst || '').replace(/[\u0000-\u001f]/g, '').trim().replace(/\s+/g, ' ').slice(0, 60);
  if (!name || !inst) {
    throw new Error('名前または楽器が正しくありません');
  }
  const songs = (Array.isArray(m.songs) ? m.songs : []).map(String);
  // 曲ごとの担当楽器（指定がなければ主な楽器）
  const si = (m.songInst && typeof m.songInst === 'object') ? m.songInst : {};
  const instFor = id => (songs.indexOf(id) < 0) ? '' : (clean_(si[id], 60) || inst);
  // 追加された楽器だけ、入れるグループを記録する（標準の楽器は空欄）
  const isCustom = INSTRUMENTS.indexOf(inst) < 0;
  // グループ名は標準のものに限らず、新しく作られたものも受け付ける
  const g = String(m.grp || '').replace(/[\u0000-\u001f]/g, '').trim().replace(/\s+/g, ' ').slice(0, 20);
  const grp = isCustom ? (g || OTHER_GROUP) : '';
  const row = [name, inst]
    .concat(SONGS.map(s => instFor(s.id)), [new Date(), grp]);
  const d = dataSheet_();
  let target = findRow_(d, name);
  if (target < 0) target = Math.max(d.getLastRow(), 1) + 1;
  d.getRange(target, 1, 1, row.length).setValues([row]);
}

function del_(name) {
  const d = dataSheet_();
  const row = findRow_(d, name.trim());
  if (row > 0) d.deleteRow(row);
}

// ===== 楽器のグループ組み替え（全員で共有。「グループ設定」シートに保存） =====
function settingsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SETTINGS) || (ensureSettings_(ss), ss.getSheetByName(SETTINGS));
}

function readOverrides_() {
  const g = settingsSheet_();
  const n = g.getLastRow() - 1;
  const map = {};
  if (n < 1) return map;
  g.getRange(2, 1, n, 2).getValues().forEach(r => {
    const inst = String(r[0]).trim(), grp = String(r[1]).trim();
    if (inst && grp) map[inst] = grp;
  });
  return map;
}

function clean_(v, max) {
  return String(v || '').replace(/[\u0000-\u001f]/g, '').trim().replace(/\s+/g, ' ').slice(0, max);
}

// grp が空なら組み替えを解除（元のグループに戻す）
function setGroup_(inst, grp) {
  inst = clean_(inst, 60);
  grp = clean_(grp, 20);
  if (!inst) throw new Error('楽器が正しくありません');
  const g = settingsSheet_();
  const last = g.getLastRow();
  let row = -1;
  if (last >= 2) {
    const names = g.getRange(2, 1, last - 1, 1).getValues();
    for (let i = 0; i < names.length; i++) {
      if (String(names[i][0]).trim() === inst) { row = i + 2; break; }
    }
  }
  if (!grp) {
    if (row > 0) g.deleteRow(row);
    return;
  }
  if (row < 0) row = Math.max(last, 1) + 1;
  g.getRange(row, 1, 1, 3).setValues([[inst, grp, new Date()]]);
}

// ===== 表示順（全員で共有。「表示順」シートのA列＝グループ、B列＝楽器） =====
function ensureOrder_(ss) {
  let o = ss.getSheetByName(ORDER);
  if (!o) o = ss.insertSheet(ORDER);
  o.getRange(1, 1, 1, 2).setValues([['グループの並び', '楽器の並び']])
    .setFontWeight('bold').setBackground('#f0ede4');
  o.getRange('A:B').setNumberFormat('@');
  o.setFrozenRows(1);
  o.setColumnWidth(1, 160);
  o.setColumnWidth(2, 300);
}

function orderSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(ORDER) || (ensureOrder_(ss), ss.getSheetByName(ORDER));
}

function readOrder_() {
  const o = orderSheet_();
  const n = o.getLastRow() - 1;
  const out = { groups: [], insts: [] };
  if (n < 1) return out;
  o.getRange(2, 1, n, 2).getValues().forEach(r => {
    const g = String(r[0]).trim(), i = String(r[1]).trim();
    if (g) out.groups.push(g);
    if (i) out.insts.push(i);
  });
  return out;
}

// kind: 'groups'（グループの並び）または 'insts'（楽器の並び）。list は名前の配列
function setOrder_(kind, list) {
  if (kind !== 'groups' && kind !== 'insts') throw new Error('並び順の種類が正しくありません');
  if (!Array.isArray(list) || list.length > 300) throw new Error('並び順が正しくありません');
  const seen = {};
  const names = [];
  list.forEach(v => {
    const t = clean_(v, 60);
    if (t && !seen[t]) { seen[t] = true; names.push(t); }
  });
  const o = orderSheet_();
  const col = kind === 'groups' ? 1 : 2;
  const rows = Math.max(o.getMaxRows() - 1, names.length, 1);
  const vals = [];
  for (let i = 0; i < rows; i++) vals.push([i < names.length ? names[i] : '']);
  o.getRange(2, col, rows, 1).setValues(vals);
}

// ===== 名前の変更（全員で共有。「名称変更」シート：A:B＝楽器、D:E＝グループ） =====
function ensureAliases_(ss) {
  let a = ss.getSheetByName(ALIASES);
  if (!a) a = ss.insertSheet(ALIASES);
  a.getRange(1, 1, 1, 5).setValues([['楽器（元の名前）', '楽器（表示名）', '', 'グループ（元の名前）', 'グループ（表示名）']])
    .setFontWeight('bold').setBackground('#f0ede4');
  a.getRange('A:E').setNumberFormat('@');
  a.setFrozenRows(1);
  [260, 200, 30, 160, 160].forEach((w, i) => a.setColumnWidth(i + 1, w));
}

function aliasSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(ALIASES) || (ensureAliases_(ss), ss.getSheetByName(ALIASES));
}

function readAliasBlock_(a, col) {
  const n = a.getLastRow() - 1;
  const map = {};
  if (n < 1) return map;
  a.getRange(2, col, n, 2).getValues().forEach(r => {
    const k = String(r[0]).trim(), v = String(r[1]).trim();
    if (k && v) map[k] = v;
  });
  return map;
}

function readAliases_() {
  const a = aliasSheet_();
  return { insts: readAliasBlock_(a, 1), groups: readAliasBlock_(a, 4) };
}

// kind: 'inst' または 'group'。name が空なら元の名前に戻す
function setAlias_(kind, key, name) {
  if (kind !== 'inst' && kind !== 'group') throw new Error('変更の種類が正しくありません');
  key = clean_(key, 60);
  name = clean_(name, kind === 'group' ? 20 : 40);
  if (!key) throw new Error('対象が正しくありません');
  const a = aliasSheet_();
  const col = kind === 'inst' ? 1 : 4;
  const map = readAliasBlock_(a, col);
  if (name) map[key] = name; else delete map[key];
  const keys = Object.keys(map);
  const rows = Math.max(a.getMaxRows() - 1, keys.length, 1);
  const vals = [];
  for (let i = 0; i < rows; i++) vals.push(i < keys.length ? [keys[i], map[keys[i]]] : ['', '']);
  a.getRange(2, col, rows, 2).setValues(vals);
}

// 行データから「曲ID → その曲の担当楽器」を作る（主な楽器と同じものは省く）
function songInstOf_(r, inst) {
  const out = {};
  SONGS.forEach((s, i) => {
    const v = String(r[2 + i]).trim();
    if (v && v !== inst) out[s.id] = v;
  });
  return out;
}

// ===== メンバー紹介ページ（profile.html）向けの追加プロフィール =====
// 「公開プロフィール」シート：A名前 B年代 C自己紹介 D所属 Eひとことタグ（、区切り） F更新日時 GMBTI H動物
// 本人が入力する任意項目。登録データ（名前・楽器）そのものはここでは変更しない。
function ensureProfiles_(ss) {
  let p = ss.getSheetByName(PROFILES);
  if (!p) p = ss.insertSheet(PROFILES);
  p.getRange(1, 1, 1, 8).setValues([['名前', '年代', '自己紹介', '所属', 'ひとことタグ', '更新日時', 'MBTI', '動物']])
    .setFontWeight('bold').setBackground('#f0ede4');
  p.getRange('A:E').setNumberFormat('@');
  p.getRange(2, 6, p.getMaxRows() - 1, 1).setNumberFormat('yyyy/mm/dd hh:mm');
  p.getRange('G:H').setNumberFormat('@');
  p.setFrozenRows(1);
  [160, 80, 320, 160, 180, 130, 70, 80].forEach((w, i) => p.setColumnWidth(i + 1, w));
}

function profileSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(PROFILES) || (ensureProfiles_(ss), ss.getSheetByName(PROFILES));
}

function findProfileRow_(p, name) {
  const last = p.getLastRow();
  if (last < 2) return -1;
  const names = p.getRange(2, 1, last - 1, 1).getValues();
  for (let i = 0; i < names.length; i++) {
    if (normName_(names[i][0]) === normName_(name)) return i + 2;
  }
  return -1;
}

function normName_(s) {
  return String(s || '').replace(/[\s\u3000]+/g, '');
}

function readProfiles_() {
  const p = profileSheet_();
  const n = p.getLastRow() - 1;
  const map = {};
  if (n < 1) return map;
  p.getRange(2, 1, n, 8).getValues().forEach(r => {
    const name = String(r[0]).trim();
    if (!name) return;
    map[name] = { age: String(r[1] || ''), intro: String(r[2] || ''), affil: String(r[3] || ''), ask: String(r[4] || ''), mbti: String(r[6] || ''), animal: String(r[7] || '') };
  });
  return map;
}

// 自己紹介は改行を保ったまま、制御文字だけ取り除く
function cleanMulti_(v, max) {
  return String(v || '')
    .replace(/[\u0000-\u0009\u000b\u000c\u000e-\u001f]/g, '')
    .replace(/\r\n?/g, '\n')
    .trim()
    .slice(0, max);
}

// 「演奏メンバー参加登録」に名前がある人だけ、追加プロフィールを保存できる
function setProfile_(name, age, intro, affil, ask, mbti, animal) {
  name = clean_(name, 50);
  if (!name) throw new Error('名前が正しくありません');
  // 全角スペースなどの違いで別人扱いにならないよう、空白を除いて照合し、名簿どおりの表記で保存する
  const hit = readRoster_().find(r => normName_(r.name) === normName_(name));
  if (!hit) throw new Error('メンバー名簿に見つからないお名前です。');
  name = hit.name;
  age = clean_(age, 10);
  if (age && AGE_OPTIONS.indexOf(age) < 0) throw new Error('年代の指定が正しくありません');
  mbti = clean_(mbti, 10).toUpperCase();
  if (mbti && MBTI_OPTIONS.indexOf(mbti) < 0) throw new Error('MBTIの指定が正しくありません');
  animal = clean_(animal, 10);
  if (animal && ANIMAL_OPTIONS.indexOf(animal) < 0) throw new Error('動物の指定が正しくありません');
  const picked = clean_(ask, 600).split('、').map(v => v.trim()).filter(v => v);
  if (picked.some(v => ASK_OPTIONS.indexOf(v) < 0)) throw new Error('選択肢が正しくありません');
  if (picked.length > 8) throw new Error('ひとことタグは8つまでです');
  ask = ASK_OPTIONS.filter(v => picked.indexOf(v) >= 0).join('、');
  affil = clean_(affil, 60);
  intro = cleanMulti_(intro, 400);
  const p = profileSheet_();
  let row = findProfileRow_(p, name);
  if (row < 0) row = Math.max(p.getLastRow(), 1) + 1;
  if (!p.getRange(1, 8).getValue()) p.getRange(1, 8).setValue('動物').setFontWeight('bold').setBackground('#f0ede4');
  p.getRange(row, 1, 1, 8).setValues([[name, age, intro, affil, ask, new Date(), mbti, animal]]);
}

function delProfile_(name) {
  name = clean_(name, 50);
  if (!name) throw new Error('名前が正しくありません');
  const p = profileSheet_();
  const row = findProfileRow_(p, name);
  if (row > 0) p.deleteRow(row);
}

// ===== メンバー名簿（パートリーダー用）から、パート・氏名・新規／継続を読む =====
// 名簿を開く負担を減らすため、5分間キャッシュする
function readRoster_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('roster3');
  if (hit) return JSON.parse(hit);
  const sh = SpreadsheetApp.openById(ROSTER_ID).getSheetByName(ROSTER_SHEET);
  const n = sh.getLastRow() - ROSTER_FIRST_ROW + 1;
  // A列パート・B列氏名・C列役割（パートリーダー／サブリーダー）・D列新規／継続
  const list = n < 1 ? [] : sh.getRange(ROSTER_FIRST_ROW, 1, n, 4).getValues()
    .map(r => ({ part: String(r[0]).trim(), name: String(r[1]).trim(), role: String(r[2]).trim(), status: String(r[3]).trim() }))
    .filter(r => r.name);
  cache.put('roster3', JSON.stringify(list), 300);
  return list;
}
