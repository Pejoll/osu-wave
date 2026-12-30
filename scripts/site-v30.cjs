// Render the three sections from the release itself. Never pass through raw HTML.
const downloads = 'https://github.com/tohrumeow/osu-wave/releases/download/v3.0/'
const shots = 'https://raw.githubusercontent.com/tohrumeow/osu-wave/v3.0/docs/'
const headings = {en:"What's new",ru:'Что нового',ja:'更新内容'}

function article(body,lang,root,escape,zoom) {
  const part=body.replace(/<!--[\s\S]*?-->\r?\n?/g,'').split(/^## /m)
    .find(text=>text.split(/\r?\n/,1)[0].trim()===headings[lang])
  if(!part)return ''
  function inline(line){
    return escape(line).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,label,url)=>url===downloads+'osu-wave-v3-update.pdf'
        ?'<a class="source" href="'+url+'">'+label+'</a>':label)
  }
  function figure(block){
    const images=[]
    for(const [,url,width,alt] of block.matchAll(/<img src="([^"]+)" width="(\d{1,3})%" alt="([^"]*)">/g)){
      const file=url.slice(shots.length)
      if(!url.startsWith(shots)||!/^release-v3\.0(?:-[a-z0-9-]+)?\.(?:jpg|png)$/.test(file))continue
      const src=root+file
      images.push('<a class="release-image" href="'+src+'" aria-label="'+escape(zoom+' · '+alt)+'" style="flex:'+Number(width)+'"><img class="shot" loading="lazy" decoding="async" src="'+src+'" alt="'+escape(alt)+'"></a>')
    }
    const label=block.match(/<br><em>([^<]+)<\/em>/)?.[1]
    if(!images.length)return ''
    return '<figure class="release-group"><div>'+images.join('')+'</div><figcaption>'+escape(label||'')+'</figcaption></figure>'
  }
  return part.replaceAll('\r','').split('\n').slice(1).join('\n').trim().split(/\n{2,}/).map(block=>{
    if(block.startsWith('### '))return '<h3>'+escape(block.slice(4))+'</h3>'
    if(block.startsWith('<p align="center">'))return figure(block)
    if(block.startsWith('- '))return '<ul>'+block.split('\n').map(s=>'<li>'+inline(s.replace(/^- /,''))+'</li>').join('')+'</ul>'
    return '<p>'+inline(block)+'</p>'
  }).join('\n')
}

module.exports={article,downloads}
