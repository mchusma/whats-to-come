// The people and stands on the Balboa boardwalk.
export function westStories({s,close,say,notify,duffy,travel,chime}){
  function banana(){
    const line='A frozen banana, dipped in chocolate. They offered to print me taste buds for this. I’m considering it.'
    function take(sail){
      s.frozenBanana=true
      chime(608)
      if(sail)return duffy()
      close()
      notify('Tap a neighbor to share your frozen banana')
    }
    say('Pip',3,s.frozenBanana?'Your chocolate’s starting to drip. Better find someone to share it with.':line,[
      [s.frozenBanana?'Find someone to share with':'Take one to share',()=>take(false)],
      ['Take one aboard',()=>take(true)],['Maybe later',close]])
  }
  return {duffy,club:duffy,banana,
    skipper:()=>say('Kai',5,s.cruise?'Told you they’d stay out all afternoon. You’re welcome to the boat anytime.':'My sister still has the keys. Good thing the Duffy knows my face. Want to pick up a few friends?',[['Take the helm',duffy],['Another time',close]]),
    pip:()=>say('Pip',3,'I used to deliver groceries. Now I deliver extremely good news. The bananas are free and the sun is out.',[
      ['Try a banana',()=>travel('newport','banana')],['Good news indeed',close]])
  }
}
