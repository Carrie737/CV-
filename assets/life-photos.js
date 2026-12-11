// Array indices are stored in old desk bookmarks. The position is the album order.
window.lifePhotos = [
  {key:'exhibition', position:2, name:'看展侧影', note:'2023 · 重庆', alt:'在展览文字和香氛展台前的留影'},
  {key:'doorway', position:1, name:'中秋游园', note:'2022 · 杭州', alt:'穿白衬衫在门前比出剪刀手'},
  {key:'night', position:3, name:'海边夜色', note:'2026 · 珠海', alt:'在夜色中双手托腮'},
  {key:'mirror', position:4, name:'咖啡小憩', note:'2024 · 宁德', alt:'手持相机拍下镜中的自己'},
  {key:'headphones', position:5, name:'音乐进行时', note:'2025 · 广州', alt:'两人戴着白色耳机合影'}
].map((photo,index)=>({...photo,index,src:'assets/life/'+photo.key+'.jpg'}));
