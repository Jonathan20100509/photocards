const TOKEN=localStorage.getItem('gh-token');   // 可选：GitHub PAT
const OWNER='<你的GitHub用户名>';
const REPO='<仓库名>';
const BRANCH='main';
const PASSWORD='ilovepurple';   // 可改成你自己的

function login(){
  if(document.getElementById('pwd').value===PASSWORD){
    document.getElementById('login').style.display='none';
    document.getElementById('panel').style.display='block';
    loadAlbums();
  }else{alert('密码错误');}
}

// 工具：调用 GitHub REST API
async function api(path,method='GET',body){
  const res=await fetch(`https://api.github.com/repos/${OWNER}/${REPO}${path}`,{
    method,
    headers:{
      'Authorization':`token ${TOKEN}`,
      'Accept':'application/vnd.github.v3+json',
      ...(body && {'Content-Type':'application/json'})
    },
    ...(body && {body:JSON.stringify(body)})
  });
  return res.json();
}

// 读取 albums.json
let albums;
async function loadAlbums(){
  const {content}=await api('/contents/data/albums.json');
  albums=JSON.parse(atob(content.replace(/\s/g,'')));
  renderAlbums();
}

// 渲染现有相册
function renderAlbums(){
  const box=document.getElementById('albums');
  box.innerHTML='';
  albums.forEach((a,idx)=>{
    const sec=document.createElement('section');
    sec.innerHTML=`
      <h4>${a.name}</h4>
      <input type="file" multiple onchange="uploadPhotos('${a.id}',this.files)"/>
      <div id="list-${a.id}"></div>
    `;
    box.appendChild(sec);
    renderPhotos(a);
  });
}

// 上传照片
async function uploadPhotos(albumId,files){
  const album=albums.find(a=>a.id===albumId);
  for(const file of files){
    const path=`photos/${albumId}/${Date.now()}-${file.name}`;
    const content=await fileToBase64(file);
    await api(`/contents/${path}`,'PUT',{
      message:`upload ${file.name}`,
      content:content.split(',')[1]
    });
    album.photos.push({src:`https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${path}`,title:file.name});
  }
  await saveAlbums();
  renderPhotos(album);
}

// 保存 albums.json
async function saveAlbums(){
  const {sha}=await api('/contents/data/albums.json');
  await api('/contents/data/albums.json','PUT',{
    message:'update albums.json',
    content:btoa(JSON.stringify(albums,null,2)),
    sha
  });
}

// 工具：file → base64
function fileToBase64(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.readAsDataURL(file);
    reader.onload=()=>resolve(reader.result);
    reader.onerror=reject;
  });
}

// 创建相册
async function createAlbum(){
  const name=document.getElementById('newAlbumName').value.trim();
  if(!name)return alert('请输入名称');
  const file=document.getElementById('newAlbumCover').files[0];
  if(!file)return alert('请选择封面');
  const id='a'+Date.now();
  const coverPath=`photos/${id}/cover.jpg`;
  const content=await fileToBase64(file);
  await api(`/contents/${coverPath}`,'PUT',{
    message:`add album ${name}`,
    content:content.split(',')[1]
  });
  albums.unshift({
    id,
    name,
    cover:`https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${coverPath}`,
    photos:[]
  });
  await saveAlbums();
  document.getElementById('newAlbumName').value='';
  document.getElementById('newAlbumCover').value='';
  renderAlbums();
}

// 删除照片
window.deletePhoto=(albumId,idx)=>{
  const album=albums.find(a=>a.id===albumId);
  album.photos.splice(idx,1);
  saveAlbums();
  renderPhotos(album);
};

// 渲染照片列表
function renderPhotos(album){
  const list=document.getElementById(`list-${album.id}`);
  list.innerHTML='';
  album.photos.forEach((p,i)=>{
    const div=document.createElement('div');
    div.className='photo';
    div.innerHTML=`
      <img src="${p.src}" style="width:120px"/>
      <input value="${p.title}" onchange="p.title=this.value;saveAlbums()"/>
      <button onclick="deletePhoto('${album.id}',${i})">删</button>
    `;
    list.appendChild(div);
  });
}