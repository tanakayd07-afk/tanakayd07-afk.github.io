(()=>{
const Q=[
 {id:"mobile",k:"スマホでの見やすさ",max:20,q:"スマホで御社のホームページを開くと、文字は読みやすく、横にずれずに見られますか？",
  o:[["読みやすい",20],["一部見にくいところがある",10],["見にくい・わからない",0]],
  fix:"スマホで読みやすい作りにする。家を探す人の多くはスマホで見るので、文字の大きさと横ずれを直すだけで離れる人が減ります。"},
 {id:"works",k:"施工事例の新しさ",max:25,q:"施工事例（工事の写真と説明）を最後に足したのはいつですか？",
  o:[["3か月以内",25],["1年以内",15],["1年以上前",5],["施工事例のページがない",0]],
  fix:"施工事例を毎月足す。最後の更新が古いと「今も営業しているのかな」と思われます。スマホ写真とひとことで十分です。"},
 {id:"contact",k:"問い合わせまでの近さ",max:20,q:"スマホでトップページを開いたとき、問い合わせのボタンか電話番号はどこにありますか？",
  o:[["最初の画面に見えている",20],["少し下に動かすと見える",12],["ずっと下のほう・わからない",4]],
  fix:"問い合わせボタンをスマホの最初の画面に置き、下に動かしても常に見えるようにする。"},
 {id:"speed",k:"表示の速さ",max:15,q:"スマホで開いたとき、表示されるまで待たされますか？",
  o:[["すぐ表示される",15],["少し待つ（3秒くらい）",8],["かなり待たされる",2]],
  fix:"写真を軽くして表示を速くする。3秒以上かかると、待てずに閉じる人が増えます。"},
 {id:"trust",k:"会社の信頼情報",max:10,q:"会社概要（所在地・代表者・建設業許可など）と、社長やスタッフの顔写真は載っていますか？",
  o:[["両方ある",10],["どちらか一方",5],["どちらもない",0]],
  fix:"会社概要と社長・スタッフの顔を載せる。大きな買い物なので「誰が建てるのか」が見えると安心されます。"},
 {id:"search",k:"検索での見え方",max:10,q:"Googleで「地域名 工務店」と検索すると、御社は出てきますか？（Googleマップを含みます）",
  o:[["1ページ目に出る",10],["2ページ目以降・マップだけ",5],["出ない・わからない",0]],
  fix:"地域名と工事の種類が入ったページを増やす。施工事例を「地域名＋工事内容」で足していくと、検索に出るきっかけが増えます。"}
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
 document.getElementById("site").textContent=u?u:"御社のホームページ";
 document.getElementById("score").textContent=score;
 document.getElementById("summary").textContent=score>=80?"よく整っています。施工事例を足し続けると、さらに強くなります。":score>=55?"土台はありますが、見る人が離れやすいところがいくつかあります。":"お客さまが比べる前に離れてしまいやすい状態です。直すと効果が出やすいところがはっきりしています。";
 document.getElementById("strips").innerHTML=rows.map(r=>`<div class="strip"><b>${esc(r.x.k)}</b><span class="v${r.pts/r.x.max<0.6?" bad":""}">${r.pts} / ${r.x.max}</span></div>`).join("");
 const worst=[...rows].sort((a,b)=>(a.pts/a.x.max)-(b.pts/b.x.max)||(b.x.max-a.x.max)).slice(0,3);
 document.getElementById("fix").innerHTML=worst.map(r=>`<li><b>${esc(r.x.k)}：</b>${esc(r.x.fix)}</li>`).join("");
 document.getElementById("selfcheck").value=`${score}点 / `+rows.map(r=>`${r.x.k}:${r.label}`).join(" / ");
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

const form=document.getElementById("apply-form");
form.addEventListener("submit",async e=>{
 e.preventDefault();
 const m=document.getElementById("applymsg"),b=document.getElementById("applybtn");
 if(!form.checkValidity()){m.className="status err";m.textContent="必須の項目と、個人情報の取り扱いへの同意を確かめてください。";form.reportValidity();return}
 const h=location.hostname,live=((typeof CONFIG!=="undefined"&&CONFIG.liveHosts)||[]).some(x=>h===x||h.endsWith("."+x));
 if(!live||!CONFIG.formAction){m.className="status";m.textContent="公開前のプレビューなので、申し込みは送られていません。";return}
 if(form.elements["bot-field"].value){location.href="thanks.html";return}
 b.disabled=true;m.className="status";m.textContent="送信しています…";
 try{
  const v=n=>(form.elements[n]&&form.elements[n].value||"").trim();
  const map={company:1995270144,person:1797041584,email:1766992087,site_url:1447800952,area:1906919547,concern:312722905,monitor:1460260523,selfcheck:1034580171};
  const body=new URLSearchParams();
  for(const k in map)body.append("entry."+map[k],v(k));
  body.append("entry.860837812",form.elements["consent"].checked?"同意する":"");
  await fetch(CONFIG.formAction,{method:"POST",mode:"no-cors",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:body.toString()});
  location.href="thanks.html";
 }catch(err){
  b.disabled=false;m.className="status err";
  m.textContent="送信できませんでした。少し時間をおいて、もう一度お試しください。";
 }
});
})();
