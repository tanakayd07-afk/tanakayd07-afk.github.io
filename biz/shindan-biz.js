/* 送り先と項目番号は歯科版と共通 */
(()=>{
const Q=[
 {id:"mobile",k:"スマホでの見やすさ",max:15,q:"スマホでホームページを開くと、文字は読みやすく、横にずれずに見られますか？",
  o:[["読みやすい",15],["一部見にくいところがある",8],["見にくい・わからない",0]],
  fix:"スマホで読みやすい作りにする。探す人の多くはスマホで見るので、文字の大きさと横ずれを直すだけで離れる人が減ります。"},
 {id:"news",k:"お知らせの新しさ",max:20,q:"休みのお知らせや新しい案内を、ホームページに最後に載せたのはいつですか？",
  o:[["1か月以内",20],["半年以内",12],["それより前・載せていない",4]],
  fix:"お知らせを新しくし、受付時間をホームページとGoogleマップで同じ内容にそろえる。止まったお知らせは「今もやっているのかな」と思われる原因になります。"},
 {id:"contact",k:"問い合わせまでの近さ",max:20,q:"スマホでトップページを開いたとき、電話や問い合わせのボタンはどこにありますか？",
  o:[["最初の画面に見えている",20],["少し下に動かすと見える",12],["ずっと下のほう・わからない",4]],
  fix:"電話と問い合わせのボタンをスマホの最初の画面に置き、下に動かしても常に見えるようにする。"},
 {id:"price",k:"料金のわかりやすさ",max:15,q:"料金や費用の目安は、トップページから2回のタップ以内で見つかりますか？",
  o:[["見つかる",15],["探せば見つかる",8],["載せていない・わからない",0]],
  fix:"料金や費用の目安を1ページにまとめ、トップから1回で行けるようにする。はじめての方がいちばん知りたいところです。"},
 {id:"first",k:"初めての方への案内",max:15,q:"「初めての方へ」のページに、申し込みから利用までの流れと、よくある質問は載っていますか？",
  o:[["両方載っている",15],["一部だけ載っている",8],["そのページがない・わからない",0]],
  fix:"「初めての方へ」のページに、申し込みから利用までの流れとよくある質問をまとめる。"},
 {id:"hours",k:"受付時間・地図のずれ",max:15,q:"ホームページとGoogleマップの、営業時間・受付時間・休みの日は同じですか？",
  o:[["同じ",15],["わからない",6],["ちがう",0]],
  fix:"ホームページとGoogleマップの時間と休みをそろえ、変わったら両方を同じ日に直す。"}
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
 document.getElementById("summary").textContent=score>=80?"よく整っています。お知らせの更新を続けると、さらに安心して選ばれます。":score>=55?"土台はありますが、はじめての方が迷いやすいところがいくつかあります。":"はじめての方が問い合わせの前に離れてしまいやすい状態です。直すと効果が出やすいところがはっきりしています。";
 document.getElementById("strips").innerHTML=rows.map(r=>`<div class="strip"><b>${esc(r.x.k)}</b><span class="v${r.pts/r.x.max<0.6?" bad":""}">${r.pts} / ${r.x.max}</span></div>`).join("");
 const worst=[...rows].sort((a,b)=>(a.pts/a.x.max)-(b.pts/b.x.max)||(b.x.max-a.x.max)).slice(0,3);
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
form.addEventListener("submit",async e=>{
 e.preventDefault();
 const m=document.getElementById("applymsg"),b=document.getElementById("applybtn");
 if(!form.checkValidity()){m.className="status err";m.textContent="必須の項目と、個人情報の取り扱いへの同意を確かめてください。";form.reportValidity();return}
 document.getElementById("selfcheck").value=`業種：${form.elements.industry.value} / ${diagnosis}`;
 const h=location.hostname,live=((typeof CONFIG!=="undefined"&&CONFIG.liveHosts)||[]).some(x=>h===x||h.endsWith("."+x));
 if(!live||!CONFIG.formAction){m.className="status";m.textContent="公開前のプレビューなので、申し込みは送られていません。";return}
 if(form.elements["bot-field"].value){location.href="../thanks.html";return}
 b.disabled=true;m.className="status";m.textContent="送信しています…";
 try{
  const v=n=>(form.elements[n]&&form.elements[n].value||"").trim();
  const map={company:648618627,person:194860351,email:1543557295,site_url:749898729,area:1177275308,concern:1688056047,monitor:1715277624,selfcheck:1052929279};
  const body=new URLSearchParams();
  for(const k in map)body.append("entry."+map[k],v(k));
  body.append("entry.120212946",form.elements["consent"].checked?"同意する":"");
  await fetch(CONFIG.formAction,{method:"POST",mode:"no-cors",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:body.toString()});
  location.href="../thanks.html";
 }catch(err){
  b.disabled=false;m.className="status err";
  m.textContent="送信できませんでした。少し時間をおいて、もう一度お試しください。";
 }
});
})();
