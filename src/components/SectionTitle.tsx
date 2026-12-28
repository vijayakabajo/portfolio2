// Keep words together while individual letters turn into view.
export function SectionTitle({text,id}:{text:string,id?:string}){
  let step=0
  return <h2 id={id} className="display" aria-label={text}>
    {(text+'.').split(' ').map((word,i)=><b key={word} aria-hidden="true">{i>0?' ':''}
      {Array.from(word,character=>
        <i key={step} style={{'--delay':step++/text.length} as React.CSSProperties}>{character}</i>)}
    </b>)}
  </h2>
}
