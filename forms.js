// The iPhone waiting list and the reviews. This key is meant to be public: the database decides what visitors can do.
const API = 'https://bdjvrtmihwgwnoiseiac.supabase.co/rest/v1/'
const KEY = 'sb_publishable_MVJyDu1ooruj2nr-AiDSpQ_mv1xDTDm'
const lang = () => document.documentElement.dataset.lang === 'e' ? 'en' : 'ht'

async function call(path, body) {
  const reply = await fetch(API + path, {
    method: body ? 'POST' : 'GET',
    headers: { apikey: KEY, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  if (!reply.ok) throw new Error((await reply.json().catch(() => ({}))).message || 'failed')
  return body ? null : reply.json()
}

const SAY = {
  joined: ['Mèsi! N ap ekri ou lè vèsyon iPhone lan pare.', "Thank you! We'll email you when the iPhone version is ready."],
  left: ['Imèl sa a pa sou lis la ankò.', 'That email is no longer on the list.'],
  reviewed: ['Mèsi anpil! Revi ou ap parèt apre nou fin li l.', 'Thank you! Your review will appear after we read it.'],
  bad_email: ['Tcheke imèl la, tanpri.', 'Please check the email address.'],
  slow_down: ['Gen twòp moun k ap ekri kounye a. Tanpri eseye ankò pita.', 'Too many people are writing right now. Please try again later.'],
  failed: ['Sa pa mache. Tcheke entènèt ou epi eseye ankò.', "That didn't work. Check your internet connection and try again."],
}
function say(form, what) {
  const [k, e] = SAY[what] || SAY.failed
  const box = form.querySelector('.said')
  box.replaceChildren(...[['k', k], ['e', e]].map(([c, text]) => Object.assign(document.createElement('span'), { className: c, textContent: text })))
}
function onSend(form, send) {
  form?.addEventListener('submit', async event => {
    event.preventDefault()
    const button = event.submitter
    // People never see this box, so only robots fill it in.
    if (form.elements.website.value) return
    button.disabled = true
    try { say(form, await send(new FormData(form), button)); form.reset() } catch (error) { say(form, error.message) }
    button.disabled = false
  })
}

onSend(document.querySelector('#iphone-form'), async (data, button) => {
  if (button.value === 'leave') { await call('rpc/leave_iphone_waitlist', { email: data.get('email') }); return 'left' }
  await call('rpc/join_iphone_waitlist', { email: data.get('email'), lang: lang() })
  return 'joined'
})
onSend(document.querySelector('#review-form'), async data => {
  await call('rpc/add_review', { name: data.get('name'), rating: +data.get('rating'), body: data.get('body'), lang: lang() })
  return 'reviewed'
})

function card(review) {
  const box = document.createElement('figure')
  const add = (tag, text, more) => box.append(Object.assign(document.createElement(tag), { textContent: text, ...more }))
  add('p', '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating), { className: 'stars' })
  box.lastChild.setAttribute('role', 'img')
  box.lastChild.setAttribute('aria-label', review.rating + ' / 5')
  add('blockquote', review.body, { lang: review.lang })
  add('figcaption', review.name + ', ' + new Date(review.created_at).toLocaleDateString('fr-FR'))
  return box
}
const list = document.querySelector('#reviews')
if (list) call('reviews?select=name,rating,body,lang,created_at&order=created_at.desc&limit=' + list.dataset.limit).then(reviews => {
  list.replaceChildren(...reviews.map(card))
  document.querySelector('#no-reviews').hidden = reviews.length > 0
}).catch(() => {})
