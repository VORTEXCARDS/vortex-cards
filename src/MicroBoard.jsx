import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowDownUp, Plus, RefreshCw, Search, Shield, Trash2, X, Flag, CheckCircle2, AlertCircle } from 'lucide-react'
import './micro-board.css'

const ASSETS = {
  USDT: { id: 'tether', networks: ['TRC20','ERC20','BEP20','TON','Solana'] },
  USDC: { id: 'usd-coin', networks: ['ERC20','BEP20','Solana','Polygon','Arbitrum'] },
  BTC: { id: 'bitcoin', networks: ['Bitcoin'] },
  ETH: { id: 'ethereum', networks: ['ERC20','Arbitrum','Optimism','Base'] },
  TON: { id: 'the-open-network', networks: ['TON'] },
  TRX: { id: 'tron', networks: ['TRC20'] },
  BNB: { id: 'binancecoin', networks: ['BEP20'] },
  SOL: { id: 'solana', networks: ['Solana'] },
  LTC: { id: 'litecoin', networks: ['Litecoin'] },
  DOGE: { id: 'dogecoin', networks: ['Dogecoin'] },
  XRP: { id: 'ripple', networks: ['XRP Ledger'] }
}
const COPY = {
  ru: {
    title:'Обмен от $1', subtitle:'Доска объявлений для небольших обменов криптовалюты.',
    sell:'Продам', buy:'Куплю', all:'Все объявления', mine:'Мои объявления', create:'Разместить объявление',
    sellAsset:'Продаю', buyAsset:'Покупаю', receive:'Хочу получить', pay:'Готов отдать',
    amount:'Количество', network:'Сеть', target:'Вторая криптовалюта', targetNetwork:'Сеть получения',
    publish:'Опубликовать', publishing:'Публикуем…', minimum:'Минимальная сумма — эквивалент 1 доллара США.',
    premium:'Автоматическая разница', rate:'Расчётная сумма', user:'Пользователь', empty:'Объявлений пока нет.',
    loading:'Загружаем объявления…', failed:'Не удалось загрузить объявления.', rateFailed:'Не удалось получить котировки. Обновите страницу позже.',
    login:'Войдите в аккаунт, чтобы размещать объявления.', amountError:'Минимальная сумма объявления — $1.',
    sameAsset:'Выберите две разные криптовалюты.', networkError:'Выберите сеть для каждой криптовалюты.',
    success:'Объявление опубликовано.', close:'Снять объявление', closed:'Объявление снято.', report:'Пожаловаться',
    reported:'Жалоба отправлена модераторам.', reason:'Причина жалобы', send:'Отправить', cancel:'Отмена',
    moderation:'Модерация объявлений', tabListings:'Объявления', tabReports:'Жалобы', tabModerators:'Модераторы', tabAudit:'Журнал действий', audit:'Журнал действий', noAudit:'Записей пока нет.', pending:'Активные объявления', reports:'Жалобы', hide:'Скрыть объявление',
    restore:'Вернуть объявление', noReports:'Новых жалоб нет.', noMine:'У вас пока нет объявлений.',
    staff:'Команда площадки', moderatorId:'UUID пользователя для назначения модератором',
    addModerator:'Назначить модератора', removeModerator:'Снять права', moderators:'Модераторы',
    modAdded:'Права модератора обновлены.', badUuid:'Введите корректный UUID пользователя.',
    statusActive:'Активно', statusHidden:'Скрыто модерацией', statusClosed:'Завершено',
    refresh:'Обновить', quote:'Котировки обновлены', premiumInfo:'К цене добавляется 5%. Сайт не удерживает эту разницу.',
    directionSell:'Продажа', directionBuy:'Покупка', hideReason:'Причина модерации', delete:'Удалить',
    noPermission:'Нет прав для этого действия.', quoteTime:'Котировки могут обновляться с задержкой.',
    note:'VORTEX UNIT не хранит и не переводит средства. Не отправляйте seed-фразы и приватные ключи.'
  },
  uk: {
    title:'Обмін від $1', subtitle:'Дошка оголошень для невеликих обмінів криптовалюти.',
    sell:'Продам', buy:'Куплю', all:'Усі оголошення', mine:'Мої оголошення', create:'Розмістити оголошення',
    sellAsset:'Продаю', buyAsset:'Купую', receive:'Хочу отримати', pay:'Готовий віддати',
    amount:'Кількість', network:'Мережа', target:'Друга криптовалюта', targetNetwork:'Мережа отримання',
    publish:'Опублікувати', publishing:'Публікуємо…', minimum:'Мінімальна сума — еквівалент 1 долара США.',
    premium:'Автоматична різниця', rate:'Розрахункова сума', user:'Користувач', empty:'Оголошень поки немає.',
    loading:'Завантажуємо оголошення…', failed:'Не вдалося завантажити оголошення.', rateFailed:'Не вдалося отримати котирування. Спробуйте пізніше.',
    login:'Увійдіть, щоб розміщувати оголошення.', amountError:'Мінімальна сума оголошення — $1.',
    sameAsset:'Оберіть дві різні криптовалюти.', networkError:'Оберіть мережу для кожної криптовалюти.',
    success:'Оголошення опубліковано.', close:'Зняти оголошення', closed:'Оголошення знято.', report:'Поскаржитися',
    reported:'Скаргу надіслано модераторам.', reason:'Причина скарги', send:'Надіслати', cancel:'Скасувати',
    moderation:'Модерація оголошень', tabListings:'Оголошення', tabReports:'Скарги', tabModerators:'Модератори', tabAudit:'Журнал дій', audit:'Журнал дій', noAudit:'Записів поки немає.', pending:'Активні оголошення', reports:'Скарги', hide:'Приховати оголошення',
    restore:'Повернути оголошення', noReports:'Нових скарг немає.', noMine:'У вас поки немає оголошень.',
    staff:'Команда майданчика', moderatorId:'UUID користувача для призначення модератором',
    addModerator:'Призначити модератора', removeModerator:'Зняти права', moderators:'Модератори',
    modAdded:'Права модератора оновлено.', badUuid:'Введіть коректний UUID користувача.',
    statusActive:'Активне', statusHidden:'Приховано модерацією', statusClosed:'Завершено',
    refresh:'Оновити', quote:'Котирування оновлено', premiumInfo:'До ціни додається 5%. Сайт не утримує цю різницю.',
    directionSell:'Продаж', directionBuy:'Купівля', hideReason:'Причина модерації', delete:'Видалити',
    noPermission:'Недостатньо прав для цієї дії.', quoteTime:'Котирування можуть оновлюватися із затримкою.',
    note:'VORTEX UNIT не зберігає та не переказує кошти. Не передавайте seed-фрази та приватні ключі.'
  },
  en: {
    title:'Exchange from $1', subtitle:'A listings board for small cryptocurrency exchanges.',
    sell:'Sell', buy:'Buy', all:'All listings', mine:'My listings', create:'Post a listing',
    sellAsset:'I am selling', buyAsset:'I want to buy', receive:'I want to receive', pay:'I can pay',
    amount:'Amount', network:'Network', target:'Second cryptocurrency', targetNetwork:'Receiving network',
    publish:'Publish', publishing:'Publishing…', minimum:'Minimum amount: the equivalent of 1 US dollar.',
    premium:'Automatic difference', rate:'Estimated amount', user:'User', empty:'No listings yet.',
    loading:'Loading listings…', failed:'Could not load listings.', rateFailed:'Could not load quotes. Please try again later.',
    login:'Sign in to post listings.', amountError:'The minimum listing value is $1.',
    sameAsset:'Choose two different cryptocurrencies.', networkError:'Choose a network for each cryptocurrency.',
    success:'Listing published.', close:'Close listing', closed:'Listing closed.', report:'Report',
    reported:'Your report was sent to moderators.', reason:'Report reason', send:'Send', cancel:'Cancel',
    moderation:'Listing moderation', tabListings:'Listings', tabReports:'Reports', tabModerators:'Moderators', tabAudit:'Activity log', audit:'Activity log', noAudit:'No activity yet.', pending:'Active listings', reports:'Reports', hide:'Hide listing',
    restore:'Restore listing', noReports:'No new reports.', noMine:'You have no listings yet.',
    staff:'Marketplace team', moderatorId:'User UUID to appoint as moderator',
    addModerator:'Appoint moderator', removeModerator:'Remove role', moderators:'Moderators',
    modAdded:'Moderator permissions updated.', badUuid:'Enter a valid user UUID.',
    statusActive:'Active', statusHidden:'Hidden by moderation', statusClosed:'Closed',
    refresh:'Refresh', quote:'Quotes refreshed', premiumInfo:'A 5% difference is added to the quote. The site does not collect it.',
    directionSell:'Sell', directionBuy:'Buy', hideReason:'Moderation reason', delete:'Delete',
    noPermission:'You do not have permission to do this.', quoteTime:'Quotes may be delayed.',
    note:'VORTEX UNIT does not hold or transfer funds. Never share seed phrases or private keys.'
  },
  de: {
    title:'Tausch ab $1', subtitle:'Anzeigen für kleine Kryptowährungstausche.',
    sell:'Verkaufe', buy:'Kaufe', all:'Alle Anzeigen', mine:'Meine Anzeigen', create:'Anzeige aufgeben',
    sellAsset:'Ich verkaufe', buyAsset:'Ich möchte kaufen', receive:'Ich möchte erhalten', pay:'Ich kann zahlen',
    amount:'Menge', network:'Netzwerk', target:'Zweite Kryptowährung', targetNetwork:'Empfangsnetzwerk',
    publish:'Veröffentlichen', publishing:'Wird veröffentlicht…', minimum:'Mindestbetrag: Gegenwert von 1 US-Dollar.',
    premium:'Automatische Differenz', rate:'Geschätzter Betrag', user:'Nutzer', empty:'Noch keine Anzeigen.',
    loading:'Anzeigen werden geladen…', failed:'Anzeigen konnten nicht geladen werden.', rateFailed:'Kurse konnten nicht geladen werden.',
    login:'Melden Sie sich an, um Anzeigen aufzugeben.', amountError:'Der Mindestwert beträgt 1 US-Dollar.',
    sameAsset:'Wählen Sie zwei verschiedene Kryptowährungen.', networkError:'Wählen Sie für jede Kryptowährung ein Netzwerk.',
    success:'Anzeige veröffentlicht.', close:'Anzeige schließen', closed:'Anzeige geschlossen.', report:'Melden',
    reported:'Meldung an die Moderation gesendet.', reason:'Meldegrund', send:'Senden', cancel:'Abbrechen',
    moderation:'Anzeigenmoderation', tabListings:'Anzeigen', tabReports:'Meldungen', tabModerators:'Moderatoren', tabAudit:'Aktivitätsprotokoll', audit:'Aktivitätsprotokoll', noAudit:'Noch keine Einträge.', pending:'Aktive Anzeigen', reports:'Meldungen', hide:'Anzeige ausblenden',
    restore:'Anzeige wiederherstellen', noReports:'Keine neuen Meldungen.', noMine:'Sie haben noch keine Anzeigen.',
    staff:'Plattformteam', moderatorId:'Benutzer-UUID für die Moderatorenrolle',
    addModerator:'Moderator ernennen', removeModerator:'Rolle entfernen', moderators:'Moderatoren',
    modAdded:'Moderatorrechte aktualisiert.', badUuid:'Geben Sie eine gültige Benutzer-UUID ein.',
    statusActive:'Aktiv', statusHidden:'Von Moderation ausgeblendet', statusClosed:'Geschlossen',
    refresh:'Aktualisieren', quote:'Kurse aktualisiert', premiumInfo:'Der Kurs enthält einen Aufschlag von 5 %. Die Website behält ihn nicht ein.',
    directionSell:'Verkauf', directionBuy:'Kauf', hideReason:'Moderationsgrund', delete:'Löschen',
    noPermission:'Keine Berechtigung für diese Aktion.', quoteTime:'Kurse können verzögert sein.',
    note:'VORTEX UNIT verwahrt oder überweist keine Gelder. Geben Sie niemals Seed-Phrasen oder private Schlüssel weiter.'
  },
  fr: {
    title:'Échange dès 1 $', subtitle:'Petites annonces pour les échanges de cryptomonnaies.',
    sell:'Vendre', buy:'Acheter', all:'Toutes les annonces', mine:'Mes annonces', create:'Publier une annonce',
    sellAsset:'Je vends', buyAsset:'Je souhaite acheter', receive:'Je souhaite recevoir', pay:'Je peux payer',
    amount:'Quantité', network:'Réseau', target:'Deuxième cryptomonnaie', targetNetwork:'Réseau de réception',
    publish:'Publier', publishing:'Publication…', minimum:'Montant minimum : l’équivalent de 1 dollar américain.',
    premium:'Différence automatique', rate:'Montant estimé', user:'Utilisateur', empty:'Aucune annonce pour le moment.',
    loading:'Chargement des annonces…', failed:'Impossible de charger les annonces.', rateFailed:'Impossible de charger les cours.',
    login:'Connectez-vous pour publier une annonce.', amountError:'Le montant minimum est de 1 dollar.',
    sameAsset:'Choisissez deux cryptomonnaies différentes.', networkError:'Choisissez un réseau pour chaque cryptomonnaie.',
    success:'Annonce publiée.', close:'Clore l’annonce', closed:'Annonce clôturée.', report:'Signaler',
    reported:'Votre signalement a été envoyé aux modérateurs.', reason:'Motif du signalement', send:'Envoyer', cancel:'Annuler',
    moderation:'Modération des annonces', tabListings:'Annonces', tabReports:'Signalements', tabModerators:'Modérateurs', tabAudit:'Journal', audit:'Journal d’activité', noAudit:'Aucune activité pour le moment.', pending:'Annonces actives', reports:'Signalements', hide:'Masquer l’annonce',
    restore:'Restaurer l’annonce', noReports:'Aucun nouveau signalement.', noMine:'Vous n’avez pas encore d’annonces.',
    staff:'Équipe de la plateforme', moderatorId:'UUID de l’utilisateur à nommer modérateur',
    addModerator:'Nommer modérateur', removeModerator:'Retirer le rôle', moderators:'Modérateurs',
    modAdded:'Autorisations de modération mises à jour.', badUuid:'Saisissez un UUID valide.',
    statusActive:'Active', statusHidden:'Masquée par la modération', statusClosed:'Clôturée',
    refresh:'Actualiser', quote:'Cours actualisés', premiumInfo:'Une différence de 5 % est ajoutée au calcul. Le site ne la prélève pas.',
    directionSell:'Vente', directionBuy:'Achat', hideReason:'Motif de modération', delete:'Supprimer',
    noPermission:'Vous n’avez pas l’autorisation.', quoteTime:'Les cours peuvent être différés.',
    note:'VORTEX UNIT ne conserve ni ne transfère de fonds. Ne partagez jamais vos phrases de récupération ni vos clés privées.'
  }
}
const format = (n) => Number(n).toLocaleString(undefined,{maximumFractionDigits:8})
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export default function MicroBoard({ supabaseClient, user, isAdmin=false, isModerator=false, language='ru', onNotice=()=>{} }) {
  const t = COPY[language] || COPY.ru
  const [direction,setDirection] = useState('sell')
  const [view,setView] = useState('all')
  const [rows,setRows] = useState([])
  const [staffListings,setStaffListings] = useState([])
  const [reports,setReports] = useState([])
  const [staffTab,setStaffTab] = useState('listings')
  const [auditRows,setAuditRows] = useState([])
  const [moderators,setModerators] = useState([])
  const [quotes,setQuotes] = useState({})
  const [quoteError,setQuoteError] = useState('')
  const [loading,setLoading] = useState(true)
  const [saving,setSaving] = useState(false)
  const [publishError,setPublishError] = useState('')
  const [showForm,setShowForm] = useState(false)
  const [asset,setAsset] = useState('USDT')
  const [network,setNetwork] = useState('TRC20')
  const [amount,setAmount] = useState('1')
  const [target,setTarget] = useState('TON')
  const [targetNetwork,setTargetNetwork] = useState('TON')
  const [reporting,setReporting] = useState(null)
  const [reportReason,setReportReason] = useState('')
  const [moderatorId,setModeratorId] = useState('')
  const [search,setSearch] = useState('')

  const loadQuotes = useCallback(async () => {
    try {
      const {data,error}=await supabaseClient.functions.invoke('super-function')
      if(error) throw error
      const next={}
      for(const code of Object.keys(ASSETS)){
        const price=Number(data?.rates?.[code])
        if(Number.isFinite(price)&&price>0)next[code]=price
      }
      if(Object.keys(next).length!==Object.keys(ASSETS).length)throw new Error('Incomplete rate snapshot')
      setQuotes(next)
      setQuoteError('')
    } catch(error) {
      setQuoteError(t.rateFailed+' '+(error.message||''))
    }
  },[supabaseClient,t.rateFailed])

  const loadListings = useCallback(async () => {
    setLoading(true)
    let query = supabaseClient.from('micro_board_listings')
      .select('id,user_id,username,direction,asset_code,network,amount,target_asset_code,target_network,target_amount,usd_value,premium_percent,status,created_at')
      .order('created_at',{ascending:false}).limit(200)
    if(view==='mine') query=query.eq('user_id',user?.id || '00000000-0000-0000-0000-000000000000')
    else if(isAdmin || isModerator) query=query.in('status',['active','hidden'])
    else query=query.eq('status','active')
    const {data,error}=await query
    if(error) { onNotice(t.failed+' '+error.message); setRows([]) }
    else setRows(data||[])
    setLoading(false)
  },[supabaseClient,user?.id,view,isAdmin,isModerator,onNotice,t.failed])

  const loadStaffListings = useCallback(async () => {
    if(!isAdmin && !isModerator) return
    const {data,error}=await supabaseClient.from('micro_board_listings')
      .select('id,user_id,username,direction,asset_code,network,amount,target_asset_code,target_network,target_amount,usd_value,premium_percent,status,created_at')
      .in('status',['active','hidden']).order('created_at',{ascending:false}).limit(200)
    if(error) onNotice(t.failed+' '+error.message)
    else setStaffListings(data||[])
  },[supabaseClient,isAdmin,isModerator,onNotice,t.failed])

  const loadReports = useCallback(async () => {
    if(!isAdmin && !isModerator) return
    const {data,error}=await supabaseClient.rpc('micro_board_staff_reports')
    if(error) onNotice(error.message)
    else setReports(data||[])
  },[supabaseClient,isAdmin,isModerator,onNotice])

  const loadModerators = useCallback(async () => {
    if(!isAdmin) return
    const {data,error}=await supabaseClient.rpc('admin_list_micro_board_moderators')
    if(error) onNotice(error.message)
    else setModerators(data||[])
  },[supabaseClient,isAdmin,onNotice])

  const loadAudit = useCallback(async () => {
    if(!isAdmin) return
    const {data,error}=await supabaseClient.from('micro_board_audit_log')
      .select('id,actor_id,action,listing_id,target_user_id,details,created_at')
      .order('created_at',{ascending:false}).limit(100)
    if(error) onNotice(error.message)
    else setAuditRows(data||[])
  },[supabaseClient,isAdmin,onNotice])

  useEffect(()=>{loadListings()},[loadListings])
  useEffect(()=>{if(isAdmin||isModerator) loadStaffListings()},[isAdmin,isModerator,loadStaffListings])
  useEffect(()=>{loadQuotes()},[loadQuotes])
  useEffect(()=>{if(isAdmin||isModerator) loadReports()},[isAdmin,isModerator,loadReports])
  useEffect(()=>{if(isAdmin) loadModerators()},[isAdmin,loadModerators])
  useEffect(()=>{if(isAdmin) loadAudit()},[isAdmin,loadAudit])
  useEffect(()=>{
    const channel=supabaseClient.channel('micro-board-live')
      .on('postgres_changes',{event:'*',schema:'public',table:'micro_board_listings'},()=>{loadListings();loadStaffListings()})
      .subscribe()
    const timer=window.setInterval(()=>loadListings(),20000)
    const quoteTimer=window.setInterval(()=>loadQuotes(),60000)
    return ()=>{window.clearInterval(timer);window.clearInterval(quoteTimer);supabaseClient.removeChannel(channel)}
  },[supabaseClient,loadListings,loadStaffListings,loadQuotes])

  const amountNum=Number(amount)
  const usdValue=amountNum*(quotes[asset]||0)
  const targetAmount=usdValue*1.05/(quotes[target]||0)
  const canPublish=Boolean(user && !saving && quotes[asset] && quotes[target] && asset!==target && usdValue>=1 && Number.isFinite(targetAmount) && targetAmount>0)

  async function publish(e) {
    e.preventDefault()
    setPublishError('')
    if(!user) {setPublishError(t.login);return}
    if(!quotes[asset] || !quotes[target]) {setPublishError(t.rateFailed);return}
    if(!Number.isFinite(usdValue) || usdValue<1) {setPublishError(t.amountError);return}
    if(asset===target) {setPublishError(t.sameAsset);return}
    if(!ASSETS[asset].networks.includes(network)||!ASSETS[target].networks.includes(targetNetwork)){setPublishError(t.networkError);return}
    setSaving(true)
    try {
      const payload={
        p_direction:direction,p_asset_code:asset,p_network:network,p_amount:amountNum,
        p_target_asset_code:target,p_target_network:targetNetwork
      }
      const {data,error}=await supabaseClient.rpc('micro_board_create_listing',payload)
      if(error) throw error
      if(!data) throw new Error('База данных не подтвердила создание объявления. Повторите попытку.')
      onNotice(t.success)
      setShowForm(false)
      setAmount('1')
      setView('all')
      await loadListings()
    } catch(error) {
      const message=error?.message||error?.details||'Неизвестная ошибка при публикации.'
      setPublishError('Не удалось опубликовать объявление: '+message)
    } finally {
      setSaving(false)
    }
  }

  async function closeListing(id) {
    const {error}=await supabaseClient.rpc('micro_board_close_own_listing',{p_listing_id:id})
    if(error) onNotice(error.message)
    else {onNotice(t.closed);await loadListings()}
  }
  async function reportListing(e) {
    e.preventDefault()
    if(!reporting || reportReason.trim().length<3) return
    const {error}=await supabaseClient.rpc('micro_board_report_listing',{p_listing_id:reporting,p_reason:reportReason.trim()})
    if(error) onNotice(error.message)
    else {onNotice(t.reported);setReporting(null);setReportReason('');await loadReports()}
  }
  async function deleteListing(id) {
    if(!window.confirm(t.delete+'? Это действие нельзя отменить.')) return
    const {error}=await supabaseClient.rpc('micro_board_delete_listing',{p_listing_id:id})
    if(error) onNotice(error.message)
    else {
      onNotice(t.delete+' — OK')
      await Promise.all([loadListings(),loadStaffListings(),loadReports(),isAdmin?loadAudit():Promise.resolve()])
    }
  }

  async function moderate(id,status) {
    const reason=window.prompt(t.hideReason,'Нарушение правил площадки')
    if(status==='hidden' && !reason?.trim()) return
    const {error}=await supabaseClient.rpc('micro_board_moderate_listing',{p_listing_id:id,p_status:status,p_reason:reason||null})
    if(error) onNotice(error.message)
    else {await Promise.all([loadListings(),loadStaffListings(),loadReports()])}
  }
  async function setModerator(e) {
    e.preventDefault()
    if(!UUID.test(moderatorId.trim())) {onNotice(t.badUuid);return}
    const {error}=await supabaseClient.rpc('admin_set_micro_board_moderator',{p_user_id:moderatorId.trim(),p_enabled:true})
    if(error) onNotice(error.message)
    else {onNotice(t.modAdded);setModeratorId('');await loadModerators()}
  }
  async function removeModerator(id) {
    if(!window.confirm(t.removeModerator+'?')) return
    const {error}=await supabaseClient.rpc('admin_set_micro_board_moderator',{p_user_id:id,p_enabled:false})
    if(error) onNotice(error.message)
    else await loadModerators()
  }

  const visibleRows=useMemo(()=>rows.filter(row=>{
    const text=[row.username,row.asset_code,row.target_asset_code,row.network,row.target_network].join(' ').toLowerCase()
    return text.includes(search.toLowerCase())
  }),[rows,search])

  function Listing({row,staffView=false}) {
    const own=row.user_id===user?.id
    const hidden=row.status==='hidden'
    return <article className="mb-listing">
      <div className="mb-listing-top"><span className={'mb-direction '+row.direction}>{row.direction==='sell'?t.sell:t.buy}</span><span className="mb-date">{new Date(row.created_at).toLocaleString()}</span></div>
      <div className="mb-pair">
        <div><small>{row.direction==='sell'?t.sellAsset:t.buyAsset}</small><b>{format(row.amount)} {row.asset_code}</b><span>{row.network}</span></div>
        <ArrowDownUp size={20}/>
        <div><small>{row.direction==='sell'?t.receive:t.pay}</small><b>{format(row.target_amount)} {row.target_asset_code}</b><span>{row.target_network}</span></div>
      </div>
      <div className="mb-listing-bottom"><span>{t.user}: <b>{row.username||'VORTEX user'}</b></span><span className="mb-premium">+5%</span></div>
      {hidden&&<p className="mb-muted">{t.statusHidden}</p>}
      <div className="mb-actions">
        {!staffView&&own&&row.status==='active'&&<button className="mb-ghost" onClick={()=>closeListing(row.id)}><X size={15}/>{t.close}</button>}
        {!staffView&&!own&&row.status==='active'&&user&&<button className="mb-ghost" onClick={()=>setReporting(row.id)}><Flag size={15}/>{t.report}</button>}
        {staffView&&row.status==='active'&&(isAdmin||isModerator)&&<button className="mb-danger" onClick={()=>moderate(row.id,'hidden')}><Shield size={15}/>{t.hide}</button>}
        {staffView&&hidden&&(isAdmin||isModerator)&&<button className="mb-ghost" onClick={()=>moderate(row.id,'active')}><CheckCircle2 size={15}/>{t.restore}</button>}
        {staffView&&(isAdmin||isModerator)&&<button className="mb-danger" onClick={()=>deleteListing(row.id)}><X size={15}/>{t.delete}</button>}
      </div>
    </article>
  }

  return <section className="micro-board">
    <header className="mb-hero"><div><span className="mb-eyebrow">VORTEX UNIT · MICRO EXCHANGE</span><h2>{t.title}</h2><p>{t.subtitle}</p><b className="mb-minimum">{t.minimum}</b></div><div className="mb-hero-amount">$1</div></header>
    <div className="mb-note">{t.note}</div>
    <div className="mb-toolbar">
      <div className="mb-tabs">
        <button className={view==='all'?'active':''} onClick={()=>setView('all')}>{t.all}</button>
        {user&&<button className={view==='mine'?'active':''} onClick={()=>setView('mine')}>{t.mine}</button>}
      </div>
      <div className="mb-toolbar-actions"><label className="mb-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="USDT, TON…"/></label><button className="mb-ghost" onClick={()=>{loadQuotes();loadListings()}}><RefreshCw size={15}/>{t.refresh}</button>{user&&<button className="mb-primary" onClick={()=>setShowForm(v=>!v)}><Plus size={16}/>{t.create}</button>}</div>
    </div>
    {quoteError&&<div className="mb-alert"><AlertCircle size={16}/>{quoteError}</div>}
    {showForm&&<form className="mb-form" onSubmit={publish}>
      <div className="mb-form-heading"><h3>{t.create}</h3><button type="button" className="mb-icon" onClick={()=>setShowForm(false)}><X size={18}/></button></div>
      <div className="mb-direction-select"><button type="button" className={direction==='sell'?'active':''} onClick={()=>setDirection('sell')}>{t.sell}</button><button type="button" className={direction==='buy'?'active':''} onClick={()=>setDirection('buy')}>{t.buy}</button></div>
      <div className="mb-form-grid">
        <label>{direction==='sell'?t.sellAsset:t.buyAsset}<select value={asset} onChange={e=>{const next=e.target.value;setAsset(next);setNetwork(ASSETS[next].networks[0]);if(next===target){const alternative=Object.keys(ASSETS).find(code=>code!==next);setTarget(alternative);setTargetNetwork(ASSETS[alternative].networks[0])}}}>{Object.keys(ASSETS).map(code=><option key={code}>{code}</option>)}</select></label>
        <label>{t.network}<select value={network} onChange={e=>setNetwork(e.target.value)}>{ASSETS[asset].networks.map(n=><option key={n}>{n}</option>)}</select></label>
        <label>{t.amount}<input type="number" min="0" step="any" value={amount} onChange={e=>setAmount(e.target.value)} required/></label>
        <label>{direction==='sell'?t.receive:t.pay}<select value={target} onChange={e=>{setTarget(e.target.value);setTargetNetwork(ASSETS[e.target.value].networks[0])}}>{Object.keys(ASSETS).filter(code=>code!==asset).map(code=><option key={code}>{code}</option>)}</select></label>
        <label>{t.targetNetwork}<select value={targetNetwork} onChange={e=>setTargetNetwork(e.target.value)}>{ASSETS[target].networks.map(n=><option key={n}>{n}</option>)}</select></label>
      </div>
      <div className="mb-quote"><span>{t.rate}: <b>{format(targetAmount)} {target}</b></span><span>{t.premium}: <b>5%</b></span></div>
      <p className="mb-muted">{t.premiumInfo} {t.quoteTime}</p>
      {publishError&&<div className="mb-alert" role="alert"><AlertCircle size={16}/>{publishError}</div>}
      <button type="button" className="mb-primary" disabled={saving} onClick={publish}>{saving?t.publishing:t.publish}</button>
    </form>}
    {reporting&&<div className="mb-modal"><form onSubmit={reportListing}><h3>{t.report}</h3><textarea value={reportReason} onChange={e=>setReportReason(e.target.value)} minLength={3} maxLength={500} placeholder={t.reason} required/><div><button type="button" className="mb-ghost" onClick={()=>{setReporting(null);setReportReason('')}}>{t.cancel}</button><button type="submit" className="mb-primary">{t.send}</button></div></form></div>}
    {loading?<p className="mb-muted">{t.loading}</p>:visibleRows.length===0?<div className="mb-empty">{t.empty}</div>:<div className="mb-list">{visibleRows.map(row=><Listing key={row.id} row={row}/>)}</div>}
    {(isAdmin||isModerator)&&<section className="mb-staff">
      <h3><Shield size={18}/>{t.moderation}</h3>
      <div className="mb-staff-tabs">
        <button className={staffTab==='listings'?'active':''} onClick={()=>setStaffTab('listings')}>{t.tabListings} ({staffListings.length})</button>
        <button className={staffTab==='reports'?'active':''} onClick={()=>setStaffTab('reports')}>{t.tabReports} ({reports.length})</button>
        {isAdmin&&<button className={staffTab==='moderators'?'active':''} onClick={()=>setStaffTab('moderators')}>{t.tabModerators}</button>}
        {isAdmin&&<button className={staffTab==='audit'?'active':''} onClick={()=>setStaffTab('audit')}>{t.tabAudit}</button>}
      </div>
      {staffTab==='listings'&&<>
        <div className="mb-staff-tools"><span>{t.pending}: {staffListings.length}</span><button className="mb-ghost" onClick={loadStaffListings}>{t.refresh}</button></div>
        {staffListings.length===0?<p className="mb-muted">{t.empty}</p>:<div className="mb-list">{staffListings.map(row=><Listing key={'staff-'+row.id} row={row} staffView/>)}</div>}
      </>}
      {staffTab==='reports'&&<>
        <div className="mb-staff-tools"><span>{t.reports}: {reports.length}</span><button className="mb-ghost" onClick={loadReports}>{t.refresh}</button></div>
        {reports.length===0?<p className="mb-muted">{t.noReports}</p>:reports.map(report=><div className="mb-report" key={report.report_id}><div><b>{report.username||report.user_id}</b><p>{report.reason}</p><small>{report.asset_code} → {report.target_asset_code}</small></div><button className="mb-danger" onClick={()=>moderate(report.listing_id,'hidden')}>{t.hide}</button></div>)}
      </>}
      {isAdmin&&staffTab==='moderators'&&<div className="mb-moderators"><h4>{t.moderators}</h4><form onSubmit={setModerator}><input value={moderatorId} onChange={e=>setModeratorId(e.target.value)} placeholder={t.moderatorId}/><button className="mb-primary">{t.addModerator}</button></form>{moderators.length===0?<p className="mb-muted">—</p>:moderators.map(m=><div className="mb-report" key={m.user_id}><span>{m.username||m.user_id}</span><button className="mb-danger" onClick={()=>removeModerator(m.user_id)}>{t.removeModerator}</button></div>)}</div>}
      {isAdmin&&staffTab==='audit'&&<>
        <div className="mb-staff-tools"><span>{t.audit}: {auditRows.length}</span><button className="mb-ghost" onClick={loadAudit}>{t.refresh}</button></div>
        {auditRows.length===0?<p className="mb-muted">{t.noAudit}</p>:<div className="mb-audit-list">{auditRows.map(item=><div className="mb-audit-row" key={item.id}><b>{item.action}</b><span>{new Date(item.created_at).toLocaleString()}</span><small>Actor: {item.actor_id||'—'}{item.listing_id?' · Listing: '+item.listing_id:''}{item.target_user_id?' · User: '+item.target_user_id:''}</small>{item.details&&Object.keys(item.details).length>0&&<small>{JSON.stringify(item.details)}</small>}</div>)}</div>}
      </>}
    </section>}
  </section>
}
