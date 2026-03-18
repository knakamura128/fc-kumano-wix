// -------------------------------------------------------------------------------- //
// Wix Velo (開発モード) 試合結果 タブ切り替えコード
//
// 【事前準備】
// 1. Wixエディタで「開発モード」をオンにします。
// 2. ページに以下の要素を追加し、プロパティパネルからそれぞれの「ID」を変更してください。
//    - ボタン1: IDを `btnHigh` にする（テキスト「高学年」）
//    - ボタン2: IDを `btnMiddle` にする（テキスト「中学年」）
//    - ボタン3: IDを `btnLow` にする（テキスト「低学年」）
//    - テーブル: IDを `resultsTable` にする（リスト＆グリッドから「テーブル」を追加）
// 3. 以下のコードをエディタ下部のコードパネル（$w.onReady... の部分）にすべて上書きで貼り付けます。
// -------------------------------------------------------------------------------- //
const matchData = {
    // 高学年データ
    high: [
        { date: "1/10", matchName: "板橋区冬大会", grade: "高A", opponent: "ペガサスFC", score: "2-0", winLoss: "◯", scorer: "" },
        { date: "1/11", matchName: "板橋区冬大会", grade: "高B", opponent: "ブルーイーグルス", score: "0-4", winLoss: "●", scorer: "" },
        { date: "1/12", matchName: "板橋区冬大会", grade: "高A", opponent: "アズサ", score: "3-0", winLoss: "◯", scorer: "" },
        { date: "1/12", matchName: "板橋区冬大会", grade: "高A", opponent: "リトル・リオ", score: "2-0", winLoss: "◯", scorer: "" },
        { date: "1/17", matchName: "フレンドリー戦", grade: "高A", opponent: "アミーゴFC", score: "1-3", winLoss: "●", scorer: "ケント" },
        { date: "1/17", matchName: "フレンドリー戦", grade: "4・5年", opponent: "アミーゴFC", score: "0-2", winLoss: "●", scorer: "" },
        { date: "1/17", matchName: "フレンドリー戦", grade: "4・6年", opponent: "アミーゴFC", score: "0-2", winLoss: "●", scorer: "" },
        { date: "1/18", matchName: "板橋区冬大会", grade: "高A", opponent: "FCレパード", score: "1-3", winLoss: "●", scorer: "ソウマ" },
        { date: "1/18", matchName: "板橋区冬大会", grade: "高A", opponent: "九曜FC", score: "0-2", winLoss: "●", scorer: "" },
        { date: "1/25", matchName: "東京リーグ", grade: "高選抜", opponent: "アミーゴFC", score: "1-4", winLoss: "●", scorer: "マイ" },
        { date: "1/25", matchName: "フレンドリー戦", grade: "高選抜", opponent: "アミーゴFC", score: "1-7", winLoss: "●", scorer: "ケント" },
        { date: "1/31", matchName: "東京リーグ", grade: "高選抜", opponent: "下丸子シューターズ", score: "0-3", winLoss: "●", scorer: "" },
        { date: "1/31", matchName: "東京リーグ", grade: "高選抜", opponent: "FC.R.E.V", score: "2-2", winLoss: "△", scorer: "ケント、トキ" },
        { date: "1/31", matchName: "フレンドリー戦", grade: "高選抜", opponent: "下丸子シューターズ", score: "0-2", winLoss: "●", scorer: "" },
        { date: "2/15", matchName: "フレンドリー戦", grade: "高A", opponent: "クリアージュロッキー6", score: "1-0", winLoss: "◯", scorer: "ヒロト" },
        { date: "2/15", matchName: "フレンドリー戦", grade: "高A", opponent: "クリアージュロッキー6", score: "1-2", winLoss: "●", scorer: "トキ" },
        { date: "2/15", matchName: "フレンドリー戦", grade: "高A", opponent: "クリアージュロッキー6", score: "0-0", winLoss: "△", scorer: "" },
        { date: "2/15", matchName: "フレンドリー戦", grade: "4・5年", opponent: "クリアージュロッキー5", score: "0-4", winLoss: "●", scorer: "" },
        { date: "2/15", matchName: "フレンドリー戦", grade: "4・5年", opponent: "クリアージュロッキー5", score: "0-13", winLoss: "●", scorer: "" },
        { date: "2/15", matchName: "フレンドリー戦", grade: "4・5年", opponent: "クリアージュロッキー5", score: "1-1", winLoss: "△", scorer: "④ヒナタ" },
        { date: "2/21", matchName: "フレンドリー戦", grade: "高選抜", opponent: "ときわ台5年", score: "2-0", winLoss: "◯", scorer: "ノゾム,マイ" },
        { date: "2/21", matchName: "フレンドリー戦", grade: "高選抜", opponent: "ときわ台5年", score: "2-0", winLoss: "◯", scorer: "" },
        { date: "2/21", matchName: "フレンドリー戦", grade: "4・5年", opponent: "ときわ台4年", score: "2-0", winLoss: "◯", scorer: "ヒロト,マイ" },
        { date: "2/21", matchName: "フレンドリー戦", grade: "4・5年", opponent: "ときわ台4年", score: "2-0", winLoss: "◯", scorer: "" },
        { date: "2/23", matchName: "東京リーグ", grade: "高選抜", opponent: "杉並シーダーズ", score: "1-2", winLoss: "●", scorer: "ヒロト" },
        { date: "2/23", matchName: "東京リーグ", grade: "高選抜", opponent: "大森キッカーズ", score: "1-1", winLoss: "△", scorer: "ノゾム" },
        { date: "2/28", matchName: "フレンドリー戦", grade: "4・5・6年", opponent: "プログレットFC", score: "1-0", winLoss: "◯", scorer: "ノゾム" },
        { date: "2/28", matchName: "フレンドリー戦", grade: "4・5・6年", opponent: "プログレットFC", score: "0-4", winLoss: "●", scorer: "" },
        { date: "2/28", matchName: "フレンドリー戦", grade: "4・5・6年", opponent: "プログレットFC", score: "1-1", winLoss: "△", scorer: "ヒロト" },
        { date: "2/28", matchName: "フレンドリー戦", grade: "4・5・6年", opponent: "プログレットFC", score: "2-4", winLoss: "●", scorer: "ノゾム,ヒロト" },
        { date: "3/7", matchName: "U12卒業大会", grade: "高選抜", opponent: "ペガサスFC", score: "3-2", winLoss: "◯", scorer: "④トウマ,トキ,ヒロト" },
        { date: "3/7", matchName: "U12卒業大会", grade: "高選抜", opponent: "下赤塚FC", score: "2-1", winLoss: "◯", scorer: "ノゾム,トキ" },
    ],
    // 中学年データ
    middle: [
        { date: "1/11", matchName: "板橋区冬大会", grade: "3年", opponent: "アミスタFC", score: "0-1", winLoss: "●", scorer: "" },
        { date: "1/17", matchName: "フレンドリー戦", grade: "3年", opponent: "アミーゴFC4年", score: "0-3", winLoss: "●", scorer: "" },
        { date: "1/24", matchName: "フレンドリー戦", grade: "3年", opponent: "杉並シーダーズ", score: "1-2", winLoss: "●", scorer: "ジン" },
        { date: "1/24", matchName: "フレンドリー戦", grade: "3年", opponent: "杉並シーダーズ", score: "0-4", winLoss: "●", scorer: "" },
        { date: "1/24", matchName: "フレンドリー戦", grade: "3年", opponent: "杉並シーダーズ", score: "2-0", winLoss: "◯", scorer: "リク、ロウ" },
        { date: "1/24", matchName: "フレンドリー戦", grade: "4・5年", opponent: "杉並シーダーズ", score: "0-3", winLoss: "●", scorer: "" },
        { date: "1/24", matchName: "フレンドリー戦", grade: "4・5年", opponent: "杉並シーダーズ", score: "0-2", winLoss: "●", scorer: "" },
        { date: "2/21", matchName: "フレンドリー戦", grade: "3年", opponent: "港南FC", score: "1-0", winLoss: "◯", scorer: "リク" },
        { date: "2/21", matchName: "フレンドリー戦", grade: "3年", opponent: "港南FC", score: "5-0", winLoss: "◯", scorer: "ダイチx3,リク,ソウイチロウ" },
        { date: "3/1", matchName: "フレンドリー戦", grade: "3年", opponent: "第一SSC", score: "1-4", winLoss: "●", scorer: "ソウスケ" },
        { date: "3/1", matchName: "フレンドリー戦", grade: "3年", opponent: "第一SSC", score: "2-5", winLoss: "●", scorer: "リョウタ,②アオイ" },
        { date: "3/1", matchName: "フレンドリー戦", grade: "3年", opponent: "第一SSC", score: "0-1", winLoss: "●", scorer: "" }
    ],
    // 低学年データ
    low: [
        { date: "1/11", matchName: "板橋区冬大会", grade: "低A", opponent: "桜川ISC", score: "11-0", winLoss: "◯", scorer: "アオイx2,アオトx2,タイラx3,ソウタ,ハルマ..." },
        { date: "1/11", matchName: "板橋区冬大会", grade: "低A", opponent: "成増SC", score: "1-5", winLoss: "●", scorer: "" },
        { date: "1/11", matchName: "板橋区冬大会", grade: "低B", opponent: "アズサジュニア", score: "2-1", winLoss: "◯", scorer: "ハルト,①アオト" },
        { date: "1/11", matchName: "板橋区冬大会", grade: "低B", opponent: "徳丸FC", score: "0-4", winLoss: "●", scorer: "" },
        { date: "1/24", matchName: "フレンドリー戦", grade: "2年", opponent: "池袋FC", score: "3-1", winLoss: "◯", scorer: "アオイx2, セイジ" },
        { date: "1/24", matchName: "フレンドリー戦", grade: "2年", opponent: "池袋FC", score: "4-2", winLoss: "◯", scorer: "アオイ,タイラx2,コウガ" },
        { date: "1/24", matchName: "フレンドリー戦", grade: "1年", opponent: "池袋FC", score: "2-0", winLoss: "◯", scorer: "アオトx2" },
        { date: "1/24", matchName: "フレンドリー戦", grade: "1年", opponent: "池袋FC", score: "4-4", winLoss: "△", scorer: "アオトx2,トア" },
        { date: "1/24", matchName: "フレンドリー戦", grade: "2年", opponent: "杉並シーダーズ", score: "5-0", winLoss: "◯", scorer: "アオト、タイラ、ヒマル、カンナ、①アオト" },
        { date: "1/24", matchName: "フレンドリー戦", grade: "2年", opponent: "杉並シーダーズ", score: "2-1", winLoss: "◯", scorer: "コウガ、ソウタ" },
        { date: "1/24", matchName: "フレンドリー戦", grade: "2年", opponent: "杉並シーダーズ", score: "1-0", winLoss: "◯", scorer: "セイジ" },
        { date: "2/1", matchName: "スマイルリーグ", grade: "2年G", opponent: "鷺宮SC", score: "1-0", winLoss: "◯", scorer: "アオト" },
        { date: "2/1", matchName: "フレンドリー戦", grade: "2年G", opponent: "鷺宮SC", score: "4-0", winLoss: "◯", scorer: "タイラ、リョウ、アオイ、アオト" },
        { date: "2/1", matchName: "フレンドリー戦", grade: "2年G", opponent: "BARONPIE", score: "2-2", winLoss: "△", scorer: "アオト、アオイ" },
        { date: "2/1", matchName: "フレンドリー戦", grade: "2年G", opponent: "BARONPIE", score: "3-1", winLoss: "◯", scorer: "タイラx2、アオト" },
        { date: "2/7", matchName: "豊洲カップ U7", grade: "1年", opponent: "スターキッカーズ", score: "1-1", winLoss: "△", scorer: "ハルマ" },
        { date: "2/7", matchName: "豊洲カップ U7", grade: "1年", opponent: "FC北砂", score: "6-0", winLoss: "◯", scorer: "アオトx3、ハルマ、レイ、OG" },
        { date: "2/15", matchName: "フレンドリー戦", grade: "2年A", opponent: "FC北前野", score: "6-1", winLoss: "◯", scorer: "エイタ,アオトx2,アオイx2,セイジ" },
        { date: "2/15", matchName: "フレンドリー戦", grade: "2年A", opponent: "滝一SC", score: "11-1", winLoss: "◯", scorer: "アオイx2,タイラ,ヒマルx2,ハルト,アオト..." },
        { date: "2/15", matchName: "フレンドリー戦", grade: "2年B", opponent: "FC北前野", score: "1-2", winLoss: "●", scorer: "ハルト" },
        { date: "2/15", matchName: "フレンドリー戦", grade: "2年B", opponent: "滝一SC", score: "5-1", winLoss: "◯", scorer: "トア,セイジx3,アオ" },
        { date: "2/21", matchName: "スマイルリーグ", grade: "1年", opponent: "BARONPIE", score: "5-0", winLoss: "◯", scorer: "ユウシン、ハルマx2,レイx2" },
        { date: "2/21", matchName: "フレンドリー戦", grade: "1年", opponent: "BARONPIE", score: "7-1", winLoss: "◯", scorer: "カンナ、ハルマx3,レイx3" },
        { date: "2/21", matchName: "フレンドリー戦", grade: "1年", opponent: "BARONPIE", score: "1-1", winLoss: "△", scorer: "カンナ" },
        { date: "2/21", matchName: "フレンドリー戦", grade: "1年", opponent: "BARONPIE", score: "1-4", winLoss: "●", scorer: "レイ" },
        { date: "2/21", matchName: "スマイルリーグ", grade: "2年橙", opponent: "境南FC", score: "0-3", winLoss: "●", scorer: "" },
        { date: "2/21", matchName: "フレンドリー戦", grade: "2年", opponent: "BOA SC", score: "5-0", winLoss: "◯", scorer: "アオト,アオイx3,セイジ" },
        { date: "2/21", matchName: "フレンドリー戦", grade: "2年", opponent: "境南FC", score: "4-2", winLoss: "◯", scorer: "アオト,アオイx2,タイラ" },
        { date: "2/21", matchName: "フレンドリー戦", grade: "2年", opponent: "BARONPIE", score: "3-2", winLoss: "◯", scorer: "イロハ,①ハルマ,アオイ" },
        { date: "2/23", matchName: "豊洲カップ U7", grade: "1年", opponent: "FC大島", score: "0-0", winLoss: "◯", scorer: "(PK 2-0) ハルマ" }
    ]
};
$w.onReady(function () {
    // 1. テーブルの列（カラム）を設定する
    // typeをstringのままにすると文字列ソートになるが、日付順で並べるため、ソート機能自体はVeloの機能を使うか
    // あるいは単純にテーブルの設定で「列ヘッダーのクリックによる並べ替え」を有効にするかです。
    // 今回は Wix の標準設計に従い、カラム定義を行ってデータバインディング時にプロパティ設定を活かします。
    // （Wixエディタのテーブル設定でも「列の並べ替え」をオンにする必要があります）
    
    // 日付で正しくソートできるように、内部用のdateObjを持たせるなどの工夫もありますが、
    // ここでは一番シンプルに各カラムにsortable機能を付与する記述をします。
    // WixのVeloテーブルでは、通常データ接続設定や、フロントエンドでの手動ソート実装になります。
    // 今回はWixエディタのテーブルプロパティパネルにて「データのソート」を有効にすることで実現できます。
    // (コード上から配列をソートする仕組みも用意しておきます)
    
    // 日付文字列("1/10"など)をソートするためのヘルパー関数
    function parseDate(dateStr) {
        if (!dateStr) return 0;
        const parts = dateStr.split('/');
        // 年はダミー(2026)でもOK、比較用
        return new Date(2026, parseInt(parts[0], 10) - 1, parseInt(parts[1], 10)).getTime();
    }
    // 各データを日付順(降順: 新しいものが上)で事前ソートしておく
    matchData.high.sort((a, b) => parseDate(b.date) - parseDate(a.date));
    matchData.middle.sort((a, b) => parseDate(b.date) - parseDate(a.date));
    matchData.low.sort((a, b) => parseDate(b.date) - parseDate(a.date));
    // テーブルカラム定義 (各カラムをクリックしてWix側でソート機能を使う場合は、エディタ設定が必要です)
    const columns = [
        { id: "date", dataPath: "date", label: "日付", type: "string", width: 60 },
        { id: "matchName", dataPath: "matchName", label: "大会・試合名", type: "string", width: 140 }, // 少し広め
        { id: "grade", dataPath: "grade", label: "学年", type: "string", width: 60 },  // 縮小
        { id: "opponent", dataPath: "opponent", label: "対戦相手", type: "string", width: 130 },
        { id: "score", dataPath: "score", label: "スコア", type: "string", width: 60 }, // 縮小
        { id: "winLoss", dataPath: "winLoss", label: "勝敗", type: "string", width: 50 }, // 縮小
        { id: "scorer", dataPath: "scorer", label: "得点者", type: "string", width: 200 } // 大幅に広げる
    ];
    $w("#resultsTable").columns = columns;
    // 2. ボタンを押したときの動作（イベント）を設定する
    $w("#btnHigh").onClick(() => switchTab("high"));
    $w("#btnMiddle").onClick(() => switchTab("middle"));
    $w("#btnLow").onClick(() => switchTab("low"));
    // 3. ページが読み込まれたときの初期表示（高学年を表示）
    switchTab("high");
    // 4. タブを切り替える処理
    function switchTab(category) {
        // 5. テーブルの空きスペースを詰める処理 (Dynamic Height)
        // データが少ない場合にテーブル下部の空白をなくすため、1ページあたりの行数を動的に設定
        let rowCount = matchData[category].length;
        if (rowCount === 0) rowCount = 1; // 0件の場合は1行分確保（後で「データなし」表示など追加可能）
        
        // Paginationの設定を動的に変更して、空の行が表示されないようにする
        $w("#resultsTable").pagination = {
            "type": "pagination",
            "rowsPerPage": rowCount
        };
        $w("#resultsTable").rows = matchData[category];
        // ▼ ボタンの見た目（アクティブ状態）を切り替える処理
        // 1 & 2: テーブルのデザインに合わせ、より分かりやすい「タブ」風のデザインに変更
        
        // アクティブなタブ（選択中）のスタイル
        // - 背景を白（またはテーブル背景色）にして、下線や枠線で選ばれていることを強調
        
        const activeStyles = {
            "backgroundColor": "#ffffff", // 背景を白に
            "color": "#0055A4",           // テキストをチームカラー等（濃い青）に
            "borderColor": "#0055A4",     // 枠線を濃い青に
            "borderWidth": "2px",         // 枠線を少し太く
            // もしWixエディタ上でボタンの下側の枠線を消す設定ができれば、より「タブ」っぽくなります
        };
        // 非アクティブなタブ（未選択）のスタイル
        const inactiveStyles = {
            "backgroundColor": "#f4f4f4", // 背景を薄いグレーに
            "color": "#666666",           // テキストを少し暗いグレーに
            "borderColor": "#dcdcdc",     // 枠線を薄いグレーに
            "borderWidth": "1px",         // 枠線を細く
        };
        // 高学年ボタンのスタイル適用
        Object.assign($w("#btnHigh").style, (category === "high") ? activeStyles : inactiveStyles);
        
        // 中学年ボタンのスタイル適用
        Object.assign($w("#btnMiddle").style, (category === "middle") ? activeStyles : inactiveStyles);
        
        // 低学年ボタンのスタイル適用
        Object.assign($w("#btnLow").style, (category === "low") ? activeStyles : inactiveStyles);
    }
});
