/* 送り先と項目番号は歯科版と共通 */
(()=>{
const Q=[
 {id:"mobile",k:"スマホでの見やすさ",max:15,q:"スマホでホームページを開くと、文字は読みやすく、横にずれずに見られますか？",
  o:[["読みやすい",15],["一部見にくいところがある",8],["見にくい",0],["わからない",4]],
  fix:"文字の大きさと横ずれを直し、スマホで読みやすい作りにする。"},
 {id:"news",k:"古い情報が残っていないか",max:20,q:"ホームページに、期限の過ぎたお知らせや、変わる前の情報（料金・時間など）が残っていませんか？",
  o:[["残っていない",20],["わからない",10],["残っている",0]],
  fix:"期限の過ぎたお知らせや変わる前の情報を消し、今の内容にそろえる。古い情報が残っていると「今もやっているのかな」と思われる原因になります。"},
 {id:"contact",k:"受付の入口までの近さ",max:20,q:"スマホでトップページを開いたとき、電話や問い合わせフォームなど、受付の入口はどこにありますか？",
  o:[["最初の画面に見えている",20],["少し下に動かすと見える",12],["ずっと下のほう",4],["わからない",6]],
  fix:"受付の入口（電話・問い合わせフォームなど）をスマホの最初の画面に置き、下に動かしても常に見えるようにする。"},
 {id:"price",k:"料金のわかりやすさ",max:15,q:"料金や費用の目安（見積もりの場合は、費用の決まり方）は、トップページから2回のタップ以内で見つかりますか？",
  o:[["見つかる",15],["探せば見つかる",8],["載せていない",0],["わからない",4]],
  fix:"料金や費用の目安（見積もりの場合は決まり方）を1ページにまとめ、トップから1回で行けるようにする。"},
 {id:"first",k:"初めての方への案内",max:15,q:"申し込みから利用までの流れと、よくある質問は、ホームページの中で見つかりますか？",
  o:[["両方見つかる",15],["一部だけ見つかる",8],["見つからない",0],["わからない",4]],
  fix:"申し込みから利用までの流れとよくある質問を、見つけやすい場所にまとめる。"},
 {id:"hours",k:"受付時間・地図のずれ",max:15,q:"ホームページとGoogleマップに載っている営業時間・休みの日は、今の実際と同じですか？",
  o:[["同じ",15],["わからない",6],["ちがう",0],["Googleマップには載せていない（ホームページは実際と同じ）",15]],
  fix:"ホームページとGoogleマップの時間と休みを今の実際にそろえ、変わったら両方を同じ日に直す。"}
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const qs=document.getElementById("qs");
qs.innerHTML=Q.map((x,i)=>`<fieldset class="q"><legend>${i+1}. ${esc(x.q)}</legend><div class="opts">${x.o.map((o,j)=>`<label><input type="radio" name="${x.id}" value="${j}"><span>${esc(o[0])}</span></label>`).join("")}</div></fieldset>`).join("");

const params=new URLSearchParams(location.search);
const pre=params.get("url");
if(pre&&/^https?:\/\//i.test(pre)){document.getElementById("u").value=pre;document.getElementById("site-url").value=pre;}

const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
document.getElementById("check").addEventListener("submit",e=>{
 e.preventDefault();
 const msg=document.getElementById("checkmsg");
 const ans=Q.map(x=>{const r=document.querySelector(`input[name="${x.id}"]:checked`);return r?Number(r.value):null});
 const miss=ans.findIndex(a=>a===null);
 if(miss>=0){msg.textContent=`${miss+1}番の質問に答えてください。`;document.querySelectorAll(".q")[miss].scrollIntoView({behavior:reduce?"auto":"smooth",block:"center"});return}
 msg.textContent="";
 const rows=Q.map((x,i)=>({x,pts:x.o[ans[i]][1],label:x.o[ans[i]][0]}));
 const score=rows.reduce((s,r)=>s+r.pts,0);
 const u=document.getElementById("u").value.trim();
 document.getElementById("site").textContent=u?u:"ホームページ";
 document.getElementById("score").textContent=score;
 document.getElementById("summary").textContent=score>=80?"回答の上では、大きく直したいところは少ない状態です。お知らせの更新を続けると安心です。":score>=55?"土台はありますが、見直したいところや確かめたいところがいくつかあります。":"優先して見直したい、または確かめたいところがあります。";
 document.getElementById("strips").innerHTML=rows.map(r=>`<div class="strip"><b>${esc(r.x.k)}</b><span class="v${r.pts/r.x.max<0.6?" bad":""}">${r.pts} / ${r.x.max}</span></div>`).join("");
 const isUnknown=r=>r.label==="わからない";
 const unknown=rows.filter(isUnknown);
 const worst=rows.filter(r=>r.pts<r.x.max&&!isUnknown(r)).sort((a,b)=>(a.pts/a.x.max)-(b.pts/b.x.max)||(b.x.max-a.x.max)).slice(0,3);
 document.getElementById("verify").hidden=unknown.length===0;
 document.getElementById("verify-list").innerHTML=unknown.map(r=>`<li><b>${esc(r.x.k)}：</b>わからないとのご回答でした。詳しい診断書で確かめます。</li>`).join("");
 document.getElementById("no-fix-detail").hidden=unknown.length>0;
 document.getElementById("no-fix").hidden=worst.length>0;
 document.getElementById("fix").innerHTML=worst.map(r=>`<li><b>${esc(r.x.k)}：</b>${esc(r.x.fix)}</li>`).join("");
 diagnosis=`${score}点 / `+rows.map(r=>`${r.x.k}:${r.label}`).join(" / ");
 if(u&&!document.getElementById("site-url").value)document.getElementById("site-url").value=u;
 const res=document.getElementById("result");res.hidden=false;
 const fill=document.getElementById("fill");fill.style.width="0";setTimeout(()=>{fill.style.width=score+"%"},60);
 res.scrollIntoView({behavior:reduce?"auto":"smooth"});
 measure(u);
});

async function measure(u){
 const box=document.getElementById("measured"),t=document.getElementById("mtext");
 box.hidden=true;
 if(typeof CONFIG==="undefined"||!CONFIG.psiKey||!/^https?:\/\//i.test(u))return;
 box.hidden=false;t.textContent="計測しています（20秒ほどかかります）…";
 try{
  const api=`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(u)}&strategy=mobile&category=performance&locale=ja&key=${encodeURIComponent(CONFIG.psiKey)}`;
  const r=await fetch(api);if(!r.ok)throw new Error(r.status);
  const d=await r.json();const lr=d.lighthouseResult;
  const perf=Math.round((lr.categories.performance.score||0)*100);
  const lcp=lr.audits["largest-contentful-paint"]?.displayValue||"不明";
  t.textContent=`表示の速さの点数：${perf} / 100。いちばん大きな画像や文章が出るまで：${lcp}。`;
 }catch(err){t.textContent="今は計測できませんでした。詳しい診断書で確かめます。"}
}

let diagnosis="未回答";
const form=document.getElementById("apply-form");
const industry=form.elements.industry;
const other=document.getElementById("other-industry");
function syncIndustry(){
 const show=industry.value==="その他";
 document.getElementById("other-field").hidden=!show;
 other.disabled=!show;
 other.required=show;
}
industry.addEventListener("change",syncIndustry);
window.addEventListener("pageshow",syncIndustry);
syncIndustry();
function showCompletion(){
 const heading=document.querySelector("#apply h2");
 const message=document.querySelector("#apply .sub");
 form.hidden=true;
 heading.textContent="お申し込みを送りました";
 message.replaceChildren(
  "送信の手続きは終わりました。ただ、こちらに届いたかどうかは、この画面ではお知らせできません。",
  document.createElement("br"),
  "数日たっても診断書が届かない場合は、お手数ですが、もう一度お申し込みください。"
 );
 heading.tabIndex=-1;
 heading.focus();
 heading.scrollIntoView({block:"center"});
}
form.addEventListener("submit",async e=>{
 e.preventDefault();
 const m=document.getElementById("applymsg"),b=document.getElementById("applybtn");
 if(!form.checkValidity()){m.className="status err";m.textContent="必須の項目と、個人情報の取り扱いへの同意を確かめてください。";form.reportValidity();return}
 const label=industry.value==="その他"?`その他（${other.value.trim()}）`:industry.value;
 document.getElementById("selfcheck").value=`業種：${label} / ${diagnosis}`;
 const h=location.hostname,live=((typeof CONFIG!=="undefined"&&CONFIG.liveHosts)||[]).some(x=>h===x||h.endsWith("."+x));
 if(!live||!CONFIG.formAction){m.className="status";m.textContent="公開前のプレビューなので、申し込みは送られていません。";return}
 if(form.elements["bot-field"].value){showCompletion();return}
 b.disabled=true;m.className="status";m.textContent="送信しています…";
 try{
  const v=n=>(form.elements[n]&&form.elements[n].value||"").trim();
  const map={company:648618627,person:194860351,email:1543557295,site_url:749898729,area:1177275308,concern:1688056047,monitor:1715277624,selfcheck:1052929279};
  const body=new URLSearchParams();
  for(const k in map)body.append("entry."+map[k],v(k));
  body.append("entry.120212946",form.elements["consent"].checked?"同意する":"");
  await fetch(CONFIG.formAction,{method:"POST",mode:"no-cors",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:body.toString()});
  showCompletion();
 }catch(err){
  b.disabled=false;m.className="status err";
  m.textContent="送信できませんでした。少し時間をおいて、もう一度お試しください。";
 }
});
})();
