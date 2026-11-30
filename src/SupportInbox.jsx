import React,{useCallback,useEffect,useState} from 'react'
import {MessageCircle,Plus,Send,ArrowLeft,RefreshCw,CheckCircle2,Clock} from 'lucide-react'
import './support-inbox.css'

const C={
 ru:{title:'Поддержка',sub:'Личная переписка с администрацией и модераторами.',new:'Новое обращение',subject:'Тема обращения',first:'Опишите вопрос',create:'Создать обращение',mine:'Мои обращения',inbox:'Входящие обращения',empty:'Обращений пока нет.',placeholder:'Напишите сообщение…',send:'Отправить',sending:'Отправляем…',open:'Открыто',closed:'Закрыто',close:'Закрыть обращение',reopen:'Открыть снова',back:'К обращениям',login:'Войдите, чтобы написать в поддержку.',failed:'Не удалось загрузить переписку.',created:'Обращение создано.',sent:'Сообщение отправлено.',refresh:'Обновить',staff:'Команда поддержки',reply:'Ответить пользователю'},
 uk:{title:'Підтримка',sub:'Особисте листування з адміністрацією та модераторами.',new:'Нове звернення',subject:'Тема звернення',first:'Опишіть питання',create:'Створити звернення',mine:'Мої звернення',inbox:'Вхідні звернення',empty:'Звернень поки немає.',placeholder:'Напишіть повідомлення…',send:'Надіслати',sending:'Надсилаємо…',open:'Відкрите',closed:'Закрите',close:'Закрити звернення',reopen:'Відкрити знову',back:'До звернень',login:'Увійдіть, щоб написати до підтримки.',failed:'Не вдалося завантажити листування.',created:'Звернення створено.',sent:'Повідомлення надіслано.',refresh:'Оновити',staff:'Команда підтримки',reply:'Відповісти користувачу'},
 en:{title:'Support',sub:'Private conversation with administrators and moderators.',new:'New request',subject:'Request subject',first:'Describe your question',create:'Create request',mine:'My requests',inbox:'Support inbox',empty:'No requests yet.',placeholder:'Write a message…',send:'Send',sending:'Sending…',open:'Open',closed:'Closed',close:'Close request',reopen:'Reopen',back:'Back to requests',login:'Sign in to contact support.',failed:'Could not load the conversation.',created:'Request created.',sent:'Message sent.',refresh:'Refresh',staff:'Support team',reply:'Reply to user'},
 de:{title:'Support',sub:'Privater Austausch mit Administratoren und Moderatoren.',new:'Neue Anfrage',subject:'Betreff',first:'Beschreiben Sie Ihr Anliegen',create:'Anfrage erstellen',mine:'Meine Anfragen',inbox:'Support-Eingang',empty:'Noch keine Anfragen.',placeholder:'Nachricht schreiben…',send:'Senden',sending:'Wird gesendet…',open:'Offen',closed:'Geschlossen',close:'Anfrage schließen',reopen:'Erneut öffnen',back:'Zurück zu Anfragen',login:'Melden Sie sich an, um den Support zu kontaktieren.',failed:'Unterhaltung konnte nicht geladen werden.',created:'Anfrage erstellt.',sent:'Nachricht gesendet.',refresh:'Aktualisieren',staff:'Support-Team',reply:'Dem Nutzer antworten'},
 fr:{title:'Assistance',sub:'Conversation privée avec les administrateurs et les modérateurs.',new:'Nouvelle demande',subject:'Sujet',first:'Décrivez votre question',create:'Créer une demande',mine:'Mes demandes',inbox:'Boîte de réception',empty:'Aucune demande pour le moment.',placeholder:'Écrire un message…',send:'Envoyer',sending:'Envoi…',open:'Ouverte',closed:'Fermée',close:'Fermer la demande',reopen:'Rouvrir',back:'Retour aux demandes',login:'Connectez-vous pour contacter le support.',failed:'Impossible de charger la conversation.',created:'Demande créée.',sent:'Message envoyé.',refresh:'Actualiser',staff:'Équipe support',reply:'Répondre à l’utilisateur'}
}
export default function SupportInbox({supabaseClient,user,isAdmin=false,isModerator=false,language='ru',onNotice=()=>{}}){
 const w=C[language]||C.ru,staff=isAdmin||isModerator
 const [threads,setThreads]=useState([]),[selected,setSelected]=useState(null),[messages,setMessages]=useState([])
 const [subject,setSubject]=useState(''),[first,setFirst]=useState(''),[draft,setDraft]=useState('')
 const [creating,setCreating]=useState(false),[sending,setSending]=useState(false),[loading,setLoading]=useState(true)
 const loadThreads=useCallback(async()=>{
  if(!user){setLoading(false);return}
  setLoading(true)
  const {data,error}=await supabaseClient.rpc(staff?'micro_board_support_list_threads':'micro_board_support_list_my_threads')
  if(error){onNotice(w.failed+' '+error.message);setThreads([])}else setThreads(data||[])
  setLoading(false)
 },[supabaseClient,user?.id,staff,onNotice,w.failed])
 const loadMessages=useCallback(async(id)=>{
  if(!id)return
  const {data,error}=await supabaseClient.rpc('micro_board_support_list_messages',{p_thread_id:id})
  if(error){onNotice(w.failed+' '+error.message);setMessages([])}else setMessages(data||[])
 },[supabaseClient,onNotice,w.failed])
 useEffect(()=>{loadThreads()},[loadThreads])
 useEffect(()=>{if(selected)loadMessages(selected.id)},[selected?.id,loadMessages])
 useEffect(()=>{
  const channel=supabaseClient.channel('micro-board-support-live')
   .on('postgres_changes',{event:'*',schema:'public',table:'micro_board_support_messages'},()=>{loadThreads();if(selected)loadMessages(selected.id)})
   .on('postgres_changes',{event:'*',schema:'public',table:'micro_board_support_threads'},()=>loadThreads())
   .subscribe()
  const timer=window.setInterval(()=>{loadThreads();if(selected)loadMessages(selected.id)},8000)
  return()=>{window.clearInterval(timer);supabaseClient.removeChannel(channel)}
 },[supabaseClient,loadThreads,loadMessages,selected?.id])
 async function createThread(e){
  e.preventDefault();if(!subject.trim()||first.trim().length<3)return
  setCreating(true)
  const {data,error}=await supabaseClient.rpc('micro_board_support_create_thread',{p_subject:subject.trim(),p_body:first.trim()})
  setCreating(false)
  if(error){onNotice(error.message);return}
  onNotice(w.created);setSubject('');setFirst('');await loadThreads()
  if(data){const row={id:data,subject:subject.trim(),status:'open',created_at:new Date().toISOString()};setSelected(row);await loadMessages(data)}
 }
 async function sendMessage(e){
  e.preventDefault();if(!selected||draft.trim().length<1)return
  setSending(true)
  const {error}=await supabaseClient.rpc('micro_board_support_send_message',{p_thread_id:selected.id,p_body:draft.trim()})
  setSending(false)
  if(error){onNotice(error.message);return}
  setDraft('');await Promise.all([loadMessages(selected.id),loadThreads()]);onNotice(w.sent)
 }
 async function setStatus(status){
  const {error}=await supabaseClient.rpc('micro_board_support_set_status',{p_thread_id:selected.id,p_status:status})
  if(error)onNotice(error.message)
  else{setSelected(v=>({...v,status}));await loadThreads()}
 }
 if(!user)return <section className="support-inbox"><h2>{w.title}</h2><p>{w.login}</p></section>
 return <section className="support-inbox">
  <header className="si-heading"><div className="si-mark"><MessageCircle size={23}/></div><div><h2>{w.title}</h2><p>{w.sub}</p></div></header>
  {!selected?<div className="si-layout">
   <section className="si-panel">
    <div className="si-panel-head"><h3>{staff?w.inbox:w.mine}</h3><button className="si-ghost" onClick={loadThreads}><RefreshCw size={15}/>{w.refresh}</button></div>
    {loading?<p className="si-muted">…</p>:threads.length===0?<p className="si-muted">{w.empty}</p>:threads.map(thread=><button className="si-thread" key={thread.id} onClick={()=>setSelected(thread)}><span><b>{thread.subject}</b><small>{staff?(thread.username||thread.user_id):new Date(thread.created_at).toLocaleString()}</small></span><em className={thread.status}>{thread.status==='open'?w.open:w.closed}</em></button>)}
   </section>
   {!staff&&<form className="si-panel si-new" onSubmit={createThread}><h3>{w.new}</h3><label>{w.subject}<input value={subject} onChange={e=>setSubject(e.target.value)} maxLength={120} required/></label><label>{w.first}<textarea value={first} onChange={e=>setFirst(e.target.value)} minLength={3} maxLength={3000} rows={5} required/></label><button className="si-primary" disabled={creating}>{creating?w.sending:w.create}</button></form>}
  </div>:<section className="si-conversation">
   <div className="si-panel-head"><button className="si-ghost" onClick={()=>{setSelected(null);setMessages([])}}><ArrowLeft size={16}/>{w.back}</button><div className="si-thread-title"><b>{selected.subject}</b><em className={selected.status}>{selected.status==='open'?w.open:w.closed}</em></div></div>
   {staff&&<div className="si-muted">{selected.username||selected.user_id} · {w.staff}</div>}
   <div className="si-messages">{messages.map(message=><article className={message.sender_id===user.id?'si-own':''} key={message.id}><small>{message.sender_name|| (message.sender_id===user.id?'Вы':w.staff)} · {new Date(message.created_at).toLocaleString()}</small><p>{message.body}</p></article>)}</div>
   <form className="si-composer" onSubmit={sendMessage}><textarea value={draft} onChange={e=>setDraft(e.target.value)} maxLength={3000} rows={2} placeholder={w.placeholder} required/><button className="si-primary" disabled={sending||selected.status!=='open'}><Send size={16}/>{sending?w.sending:w.send}</button></form>
   {staff&&<div className="si-status-actions">{selected.status==='open'?<button className="si-ghost" onClick={()=>setStatus('closed')}>{w.close}</button>:<button className="si-ghost" onClick={()=>setStatus('open')}>{w.reopen}</button>}</div>}
  </section>}
 </section>
}