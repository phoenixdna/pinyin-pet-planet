// 用户要求停用各处提示文字的语音，只保留教学示范及对错反馈音。
// 录音中的教学音禁播仍保留，避免把电脑的示范录进孩子的答案。
export function wireAudioGuards(root:HTMLElement){
  if(root.querySelector('#mic-level'))root.querySelectorAll<HTMLButtonElement>('[data-phonics-audio],[data-story-read],[data-speak],[data-example-audio],[data-word-option-audio]').forEach(b=>b.disabled=true)
}
