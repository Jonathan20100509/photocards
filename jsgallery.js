// 读取 URL 参数 ?id=xxx
const params=new URLSearchParams(location.search);
const albumId=params.get('id');

// 加载 albums.json
const data=await (await fetch('data/albums.json')).json();

if(!albumId){
  // 首页：渲染相册卡片
  const list=document.getElementById('album-list');
  data.forEach(a=>{
    const card=document.createElement('div');
    card.className='album-card';
    card.innerHTML=`
      <a href="album.html?id=${a.id}">
        <img src="${a.cover}" alt=""/>
        <h3>${a.name}</h3>
      </a>`;
    list.appendChild(card);
  });
}else{
  // 相册详情页
  const album=data.find(d=>d.id===albumId);
  document.getElementById('album-title').textContent=album.name;
  const grid=document.getElementById('photo-grid');
  album.photos.forEach(p=>{
    const div=document.createElement('div');
    div.className='photo';
    div.innerHTML=`<img src="${p.src}" loading="lazy"/><p>${p.title}</p>`;
    grid.appendChild(div);
  });
}