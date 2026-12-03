import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createPortal } from 'react-dom'
import { createClient } from '@supabase/supabase-js'
import {
  Home, CreditCard, Users, Store, UserRound, Shield, ArrowLeftRight,
  Plus, Copy, Menu, X, Download, Wallet, LogOut, Trash2, Sparkles, Eye, Mail, Gem, Trophy, History, Layers, Search, Gamepad2, MessageCircle, Send, Flag, Pin, PinOff, ClipboardList
} from 'lucide-react'
import './style.css'
import WantedSection from './WantedSection.jsx'
import MicroBoard from './MicroBoard.jsx'
import SupportInbox from './SupportInbox.jsx'

try { sessionStorage.removeItem('vortex-startup-reload') } catch (_) {}

const supabaseUrl = 'https://rrpjzfaqmkrawvtvpqfm.supabase.co'
const supabaseKey = 'sb_publishable_giHUqFHf-WWatUkS7AqNPA_UVkgA1ps'
// Keep website and installed PWA sessions separate on the same device.
const isStandaloneApp = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
const authStorageKey = isStandaloneApp ? 'vortex-unit-installed-app-auth' : 'sb-rrpjzfaqmkrawvtvpqfm-auth-token'
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { storageKey: authStorageKey } })


function BrandLogo({ className = '' }) {
  return <svg className={className} viewBox="0 0 300 300" role="img" aria-label="100¢ЕНТОВ" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="brand-coin" cx="48%" cy="34%" r="72%"><stop stopColor="#12395d"/><stop offset=".62" stopColor="#082344"/><stop offset="1" stopColor="#03132d"/></radialGradient>
      <linearGradient id="brand-cyan" x1="40" y1="35" x2="260" y2="265" gradientUnits="userSpaceOnUse"><stop stopColor="#25f5ff"/><stop offset=".48" stopColor="#00b9f2"/><stop offset="1" stopColor="#087bd0"/></linearGradient>
      <linearGradient id="brand-gold" x1="118" y1="105" x2="190" y2="205" gradientUnits="userSpaceOnUse"><stop stopColor="#ffe99b"/><stop offset="1" stopColor="#d5a23e"/></linearGradient>
    </defs>
    <circle cx="150" cy="150" r="145" fill="#020d22" stroke="#06365c" strokeWidth="5"/>
    <circle cx="150" cy="150" r="132" fill="url(#brand-coin)" stroke="url(#brand-cyan)" strokeWidth="7"/>
    <circle cx="150" cy="150" r="116" fill="none" stroke="#0879a9" strokeWidth="2" opacity=".75"/>
    <circle cx="150" cy="150" r="91" fill="#0b294a" stroke="#1b5b83" strokeWidth="2"/>
    <path d="M61 151 C61 91 103 49 158 49 C202 49 235 70 254 104" fill="none" stroke="url(#brand-cyan)" strokeWidth="16" strokeLinecap="round"/>
    <path d="M235 69 L281 124 L216 115 Q243 98 235 69Z" fill="#12e7fa" stroke="#42f6ff" strokeWidth="1.5"/>
    <path d="M239 149 C239 209 197 251 142 251 C98 251 65 230 46 196" fill="none" stroke="url(#brand-cyan)" strokeWidth="16" strokeLinecap="round"/>
    <path d="M65 231 L19 176 L84 185 Q57 202 65 231Z" fill="#079fe8" stroke="#20d9f4" strokeWidth="1.5"/>
    <text x="150" y="166" textAnchor="middle" fontFamily="Arial,Helvetica,sans-serif" fontSize="72" fontStyle="italic" fontWeight="800" letterSpacing="-5" fill="#f5f9ff">100<tspan fill="url(#brand-gold)">¢</tspan></text>
    <path d="M111 190h78" stroke="#20e5f7" strokeWidth="3.5" strokeLinecap="round"/>
  </svg>
}

function PublicCentLogo({ className = '' }) {
  return <img className={className} src={`${import.meta.env.BASE_URL}100c-logo.webp`} alt="100¢ЕНТОВ" />;
}

function App() {
  const [tab, setTab] = useState('home')
  const [rareView, setRareView] = useState('gallery')
  const [language, setLanguage] = useState(() => localStorage.getItem('vortex-language') || 'ru')
  const [analytics, setAnalytics] = useState({ total: 0, today: 0, week: 0, unique: 0, error: '' })
  const [menu, setMenu] = useState(false)
  const [installPrompt, setInstallPrompt] = useState(null)
  const [isInstalled, setIsInstalled] = useState(false)
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [publicAuthOpen, setPublicAuthOpen] = useState(false)
  const [publicInfoPage, setPublicInfoPage] = useState('')
  const [publicFooterOpen, setPublicFooterOpen] = useState('')
  const [pushEnabled, setPushEnabled] = useState(false)
  const [pushPromptOpen, setPushPromptOpen] = useState(false)
  const [pushBusy, setPushBusy] = useState(false)
  const pushServerReady = Boolean(import.meta.env.VITE_VAPID_PUBLIC_KEY)
  const [profileSettingsOpen, setProfileSettingsOpen] = useState(false)
  const [username, setUsername] = useState('')
  const [signupUsername, setSignupUsername] = useState('')
  const [usernameBusy, setUsernameBusy] = useState(false)
  const [avatarBusy, setAvatarBusy] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletePhrase, setDeletePhrase] = useState('')
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [cards, setCards] = useState(1)
  const [listings, setListings] = useState([])
  const [listingPage, setListingPage] = useState(1)
  const [listingCount, setListingCount] = useState(0)
  const [selectedListing, setSelectedListing] = useState(null)
  const [marketLoading, setMarketLoading] = useState(false)
  const [marketError, setMarketError] = useState('')
  const [price, setPrice] = useState('')
  const [assetCode, setAssetCode] = useState('')
  const [microAsset, setMicroAsset] = useState('USDT')
  const [microNetwork, setMicroNetwork] = useState('TRC20')
  const [microAmount, setMicroAmount] = useState('1')
  const [microBank, setMicroBank] = useState('Monobank')
  const [microPayout, setMicroPayout] = useState('UAH')
  const [referrals] = useState(0)
  const [isAdmin, setIsAdmin] = useState(false)
  const [isModerator, setIsModerator] = useState(false)
  const [adminLoading, setAdminLoading] = useState(false)
  const [adminData, setAdminData] = useState([])
  const [adminDataLoading, setAdminDataLoading] = useState(false)
  const [adminAuditPage, setAdminAuditPage] = useState(0)
  const [adminAuditOpen, setAdminAuditOpen] = useState(false)
  const [adminOpenSection, setAdminOpenSection] = useState('')
  const [adminAuditCount, setAdminAuditCount] = useState(0)
  const ADMIN_AUDIT_PAGE_SIZE = 100
  const [adminUsers, setAdminUsers] = useState([])
  const [adminUsersLoading, setAdminUsersLoading] = useState(false)
  const [adminUserSearch, setAdminUserSearch] = useState('')
  const [adminUserOffset, setAdminUserOffset] = useState(0)
  const [adminUsersHasMore, setAdminUsersHasMore] = useState(false)
  const [financial, setFinancial] = useState({ ledger: [], deposits: [], withdrawals: [], exchanges: [], error: '', loading: false })
  const [historyTab, setHistoryTab] = useState('deposits')
  const [transferEmail, setTransferEmail] = useState('')
  const [transferQuantity, setTransferQuantity] = useState('1')
  const [adminActionBusy, setAdminActionBusy] = useState(false)
  const [issueOwnerId, setIssueOwnerId] = useState('')
  const [issueSerial, setIssueSerial] = useState('')
  const [microAdminSettings, setMicroAdminSettings] = useState({ enabled: false, min_amount_usd: '1', max_amount_usd: '500', fee_percent: '0', provider_ready: false })
  const [microSettingsSaving, setMicroSettingsSaving] = useState(false)

  const adminTables = [
    { name: 'admin_audit_log', label: 'Журнал действий администратора' },
  ]

  async function loadAnalytics() {
    const since = new Date(); since.setDate(since.getDate() - 7); since.setHours(0,0,0,0)
    const todayStart = new Date(); todayStart.setHours(0,0,0,0)
    try {
      const [all, today, recent] = await Promise.all([
        supabase.from('site_visits').select('*', { count: 'exact', head: true }),
        supabase.from('site_visits').select('*', { count: 'exact', head: true }).gte('visited_at', todayStart.toISOString()),
        supabase.from('site_visits').select('session_id, visited_at').gte('visited_at', since.toISOString()).limit(5000)
      ])
      const failed = all.error || today.error || recent.error
      if (failed) throw failed
      setAnalytics({ total: all.count || 0, today: today.count || 0, week: recent.data?.length || 0, unique: new Set((recent.data || []).map(x => x.session_id)).size, error: '' })
    } catch (error) {
      setAnalytics(v => ({ ...v, error: error.message || 'Не удалось загрузить статистику' }))
    }
  }

  async function loadFinancialData() {
    if (!user) {
      setFinancial({ ledger: [], cards: [], deposits: [], withdrawals: [], exchanges: [], error: '', loading: false })
      return
    }
    setFinancial(v => ({ ...v, loading: true, error: '' }))
    try {
      const [ledger, deposits, withdrawals, exchanges] = await Promise.all([
        supabase.from('wallet_ledger').select('id, asset_code, amount, entry_type, description, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(100),
        supabase.from('crypto_deposit_requests').select('id, asset_code, network, amount_expected, amount_received, status, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20),
        supabase.from('crypto_withdrawal_requests').select('id, asset_code, network, amount, fee, status, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20),
        supabase.from('exchange_requests').select('id, from_asset, amount_in, to_asset, amount_out, status, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20)
      ])
      const failed = [ledger, deposits, withdrawals, exchanges].find(result => result.error)
      if (failed) throw failed.error
      setFinancial({
        ledger: ledger.data || [],
        deposits: deposits.data || [],
        withdrawals: withdrawals.data || [],
        exchanges: exchanges.data || [],
        error: '',
        loading: false
      })
    } catch (error) {
      setFinancial(v => ({ ...v, loading: false, error: error.message || 'Не удалось загрузить финансовые данные' }))
    }
  }

  async function transferCards(e) {
    e.preventDefault()
    if (!user) { setNotice('Сначала войдите в аккаунт.'); return }
    const quantity = Number(transferQuantity)
    if (!transferEmail.trim() || !Number.isInteger(quantity) || quantity < 1) {
      setNotice('Укажите email получателя и целое количество карточек.'); return
    }
    setBusy(true)
    try {
      const { data, error } = await supabase.rpc('transfer_cards', {
        p_recipient_email: transferEmail.trim(), p_quantity: quantity
      })
      if (error) throw error
      setTransferEmail('')
      setTransferQuantity('1')
      await loadFinancialData()
      setNotice(`Успешно передано карточек: ${data?.transferred ?? quantity}.`)
    } catch (error) {
      setNotice('Не удалось передать юниты: ' + (error.message || 'ошибка операции'))
    } finally { setBusy(false) }
  }

  async function saveMicroAdminSettings(e) {
    e.preventDefault()
    if (!isAdmin || microSettingsSaving) return
    const min = Number(microAdminSettings.min_amount_usd)
    const max = Number(microAdminSettings.max_amount_usd)
    const fee = Number(microAdminSettings.fee_percent)
    if (!Number.isFinite(min) || min < 1 || !Number.isFinite(max) || max < min || !Number.isFinite(fee) || fee < 0 || fee > 25) {
      setNotice('Проверьте лимиты и комиссию: минимум от $1, максимум не ниже минимума, комиссия 0–25%.')
      return
    }
    setMicroSettingsSaving(true)
    try {
      const { error } = await supabase.rpc('admin_update_micro_exchange_settings', {
        p_enabled: microAdminSettings.enabled,
        p_min_amount_usd: min,
        p_max_amount_usd: max,
        p_fee_percent: fee
      })
      if (error) throw error
      setNotice('Настройки Micro Exchange сохранены.')
      await loadAdminData()
    } catch (error) {
      setNotice('Не удалось сохранить настройки Micro Exchange: ' + (error.message || 'ошибка сервера'))
    } finally { setMicroSettingsSaving(false) }
  }

  async function issueCard(e) {
    e.preventDefault()
    if (!isAdmin || !issueOwnerId.trim() || !issueSerial.trim()) return
    await runAdminAction('admin_issue_card', { p_owner_id: issueOwnerId.trim(), p_serial_number: issueSerial.trim() }, 'Юнит выпущен и закреплён за пользователем.')
    setIssueSerial('')
  }

  async function runAdminAction(rpcName, args, successMessage) {
    if (!isAdmin || adminActionBusy) return
    setAdminActionBusy(true)
    try {
      const { error } = await supabase.rpc(rpcName, args)
      if (error) throw error
      setNotice(successMessage)
      await Promise.all([loadAdminData(), loadAdminUsers()])
    } catch (error) {
      setNotice('Действие не выполнено: ' + (error.message || 'ошибка сервера'))
    } finally { setAdminActionBusy(false) }
  }

  async function loadAdminUsers(search = adminUserSearch, offset = 0) {
    if (!isAdmin) return
    setAdminUsersLoading(true)
    try {
      const { data, error } = await supabase.rpc('admin_list_users', {
        p_search: search.trim() || null,
        p_limit: 200,
        p_offset: offset
      })
      if (error) throw error
      setAdminUsers(data || [])
      setAdminUserOffset(offset)
      setAdminUsersHasMore((data || []).length === 200)
    } catch (error) {
      setAdminUsers([])
      setAdminUsersHasMore(false)
      setNotice('Не удалось загрузить список пользователей: ' + (error.message || 'ошибка сервера'))
    } finally {
      setAdminUsersLoading(false)
    }
  }

  async function loadMarketplace(page = listingPage) {
    const pageSize = 5
    setMarketLoading(true)
    setMarketError('')
    try {
      const from = (page - 1) * pageSize
      const { data, error, count } = await supabase
        .from('market_listings')
        .select('id, seller_id, quantity, price, status, created_at', { count: 'exact' })
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .range(from, from + pageSize - 1)
      if (error) throw error
      setListingCount(count || 0)
      const listingIds = (data || []).map(item => item.id)
      const [currencyResult, inventoryResult] = await Promise.all([
        listingIds.length
          ? supabase.from('market_listing_currencies').select('listing_id, asset_code').in('listing_id', listingIds)
          : Promise.resolve({ data: [], error: null }),
        listingIds.length
          ? supabase.from('card_inventory').select('listing_id, serial_number').in('listing_id', listingIds)
          : Promise.resolve({ data: [], error: null })
      ])
      if (currencyResult.error) throw currencyResult.error
      if (inventoryResult.error) throw inventoryResult.error
      const currencyByListing = Object.fromEntries((currencyResult.data || []).map(row => [row.listing_id, row.asset_code]))
      const serialsByListing = {}
      ;(inventoryResult.data || []).forEach(row => {
        if (!serialsByListing[row.listing_id]) serialsByListing[row.listing_id] = []
        serialsByListing[row.listing_id].push(row.serial_number)
      })
      const pricedListings = (data || []).filter(item => currencyByListing[item.id])
      const sellerIds = [...new Set(pricedListings.map(item => item.seller_id).filter(Boolean))]
      let profilesById = {}
      if (sellerIds.length) {
        const { data: profiles, error: profilesError } = await supabase
          .from('user_profiles')
          .select('user_id, username, avatar_url')
          .in('user_id', sellerIds)
        if (profilesError) console.warn('Не удалось загрузить аватары продавцов:', profilesError.message)
        profilesById = Object.fromEntries((profiles || []).map(profile => [profile.user_id, profile]))
      }
      setListings(pricedListings.map(item => {
        const profile = profilesById[item.seller_id] || {}
        const isMine = item.seller_id === user?.id
        return {
          id: item.id,
          sellerId: item.seller_id,
          isMine,
          seller: profile.username || (isMine ? (user?.user_metadata?.username || 'Вы') : 'Пользователь'),
          avatarUrl: profile.avatar_url || (isMine ? user?.user_metadata?.avatar_url : '') || '',
          qty: Number(item.quantity || 0),
          price: Number(item.price || 0),
          assetCode: currencyByListing[item.id],
          createdAt: item.created_at,
          serialNumbers: serialsByListing[item.id] || []
        }
      }))
    } catch (error) {
      setListings([])
      setMarketError(error.message || 'Не удалось загрузить объявления')
    } finally {
      setMarketLoading(false)
    }
  }

  async function loadAdminData(auditPage = adminAuditPage) {
    setAdminDataLoading(true)
    const results = await Promise.all(adminTables.map(async table => {
      try {
        let request = supabase.from(table.name).select('*')
        if (table.name === 'admin_audit_log') {
          request = request.order('created_at', { ascending: false }).range(auditPage * ADMIN_AUDIT_PAGE_SIZE, (auditPage + 1) * ADMIN_AUDIT_PAGE_SIZE - 1)
          const { data, error, count } = await supabase.from(table.name).select('*', { count: 'exact' }).order('created_at', { ascending: false }).range(auditPage * ADMIN_AUDIT_PAGE_SIZE, (auditPage + 1) * ADMIN_AUDIT_PAGE_SIZE - 1)
          if (error) return { ...table, rows: [], error: error.message }
          setAdminAuditCount(count || 0)
          return { ...table, rows: data || [], error: '' }
        }
        const { data, error } = await request.limit(50)
        if (error) return { ...table, rows: [], error: error.message }
        return { ...table, rows: data || [], error: '' }
      } catch (error) {
        return { ...table, rows: [], error: error.message || 'Не удалось загрузить данные' }
      }
    }))
    setAdminData(results)
    setAdminDataLoading(false)
  }

  useEffect(() => {
    if (tab === 'admin' && isAdmin) {
      loadAdminData(); loadAdminUsers(''); loadAnalytics()
      supabase.from('micro_exchange_settings').select('*').eq('id', true).maybeSingle().then(({ data, error }) => {
        if (error) { setNotice('Настройки Micro Exchange: ' + error.message); return }
        if (data) setMicroAdminSettings({ enabled: data.enabled, min_amount_usd: String(data.min_amount_usd), max_amount_usd: String(data.max_amount_usd), fee_percent: String(data.fee_percent), provider_ready: data.provider_ready })
      })
    }
  }, [tab, isAdmin])

  useEffect(() => {
    if (tab === 'admin' && !adminLoading && !isAdmin) setTab('home')
  }, [tab, adminLoading, isAdmin])

  useEffect(() => {
    if (tab === 'market') loadMarketplace(listingPage)
  }, [tab])

  useEffect(() => {
    if (tab === 'profile' && user) loadFinancialData()
  }, [tab, user?.id])

  async function checkAdmin(currentUser) {
    if (!currentUser) {
      setIsAdmin(false)
      setIsModerator(false)
      setAdminLoading(false)
      return
    }
    setAdminLoading(true)
    try {
      const [adminResult, moderatorResult] = await Promise.all([
        supabase.rpc('is_admin'),
        supabase.rpc('is_micro_board_moderator')
      ])
      if (adminResult.error) throw adminResult.error
      setIsAdmin(adminResult.data === true)
      setIsModerator(moderatorResult.error ? false : moderatorResult.data === true)
    } catch (error) {
      console.error('Ошибка проверки прав доступа:', error)
      setIsAdmin(false)
      setIsModerator(false)
    } finally {
      setAdminLoading(false)
    }
  }

  // Global Wanted chat notifications: keep active on every app tab, not only WantedSection.
  useEffect(() => {
    if (!user?.id) return
    let active = true
    const channel = supabase.channel('vortex-global-wanted-notices-' + user.id)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'card_request_messages' }, async payload => {
        const message = payload.new
        if (!message?.response_id || message.sender_id === user.id) return
        try {
          const { data: response, error: responseError } = await supabase
            .from('card_request_responses')
            .select('id, request_id, responder_id')
            .eq('id', message.response_id)
            .maybeSingle()
          if (responseError) throw responseError
          if (!response) return
          const { data: request, error: requestError } = await supabase
            .from('card_requests')
            .select('id, card_number, requester_id')
            .eq('id', response.request_id)
            .maybeSingle()
          if (requestError) throw requestError
          if (!request) return
          const recipientId = message.sender_id === response.responder_id
            ? request.requester_id
            : response.responder_id
          if (!active || recipientId !== user.id) return
          const { data: profile } = await supabase
            .from('user_profiles')
            .select('username')
            .eq('user_id', message.sender_id)
            .maybeSingle()
          if (!active) return
          const labels = {
            ru: { title: 'Новое сообщение', card: 'Карточка №' },
            uk: { title: 'Нове повідомлення', card: 'Картка №' },
            en: { title: 'New message', card: 'Card #' },
            de: { title: 'Neue Nachricht', card: 'Karte Nr.' },
            fr: { title: 'Nouveau message', card: 'Carte n°' }
          }
          const words = labels[language] || labels.ru
          const sender = profile?.username || (language === 'en' ? 'User' : language === 'de' ? 'Benutzer' : language === 'fr' ? 'Utilisateur' : language === 'uk' ? 'Користувач' : 'Пользователь')
          const body = words.card + request.card_number + ' · ' + sender
          setNotice(words.title + ': ' + body)
          if ('Notification' in window && Notification.permission === 'granted' && document.visibilityState !== 'visible') {
            new Notification('100¢ЕНТОВ · ' + words.title, { body, tag: 'vortex-wanted-' + message.id })
          }
        } catch (error) {
          console.error('Ошибка уведомления о сообщении VORTEX:', error)
        }
      })
      .subscribe((status, error) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.error('Не удалось подключить уведомления VORTEX Realtime:', status, error)
        }
      })
    return () => {
      active = false
      supabase.removeChannel(channel)
    }
  }, [user?.id, language])

  useEffect(() => {
    checkAdmin(user)
  }, [user])

  useEffect(() => {
    loadFinancialData()
  }, [user])

  useEffect(() => {
    localStorage.setItem('vortex-language', language)
  }, [language])

  // Keep the public login dialog centered in the viewport, outside transformed page containers.
  useEffect(() => {
    if (!publicAuthOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = event => {
      if (event.key === 'Escape') {
        setPublicAuthOpen(false)
        setNotice('')
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [publicAuthOpen])

  useEffect(() => {
    setUsername(user?.user_metadata?.username || '')
  }, [user?.id, user?.user_metadata?.username])

  useEffect(() => {
    if (!user) {
      setPushEnabled(false)
      setPushPromptOpen(false)
      return
    }
    const metadata = user.user_metadata || {}
    setPushEnabled(metadata.push_notifications_enabled === true)
    setPushPromptOpen(!metadata.push_consent_status || metadata.push_consent_status === 'pending')
  }, [user?.id, user?.user_metadata?.push_consent_status, user?.user_metadata?.push_notifications_enabled])

  async function saveUsername(e) {
    e.preventDefault()
    if (!user || usernameBusy) return
    const clean = username.trim()
    if (clean.length < 2 || clean.length > 24) {
      setNotice('Имя пользователя должно содержать от 2 до 24 символов.')
      return
    }
    if (!/^[\p{L}\p{N}_ .-]+$/u.test(clean)) {
      setNotice('Используйте буквы, цифры, пробел, точку, дефис или подчёркивание.')
      return
    }
    setUsernameBusy(true)
    try {
      const { data, error } = await supabase.auth.updateUser({ data: { username: clean } })
      if (error) throw error
      const { error: profileError } = await supabase.from('user_profiles').upsert({
        user_id: user.id, username: clean,
        avatar_url: data.user.user_metadata?.avatar_url || null,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' })
      if (profileError) throw profileError
      setUser(data.user)
      setNotice('Имя пользователя сохранено.')
    } catch (error) {
      setNotice('Не удалось сохранить имя: ' + (error.message || 'ошибка'))
    } finally {
      setUsernameBusy(false)
    }
  }

  async function uploadAvatar(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !user || avatarBusy) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setNotice('Выберите изображение JPG, PNG или WEBP.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setNotice('Размер изображения не должен превышать 5 МБ.')
      return
    }
    setAvatarBusy(true)
    try {
      const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
      const path = user.id + '/avatar.' + extension
      const oldPath = user.user_metadata?.avatar_path
      const { error: uploadError } = await supabase.storage.from('avatars').upload(path, file, {
        cacheControl: '3600', upsert: true, contentType: file.type
      })
      if (uploadError) throw uploadError
      const { data: publicData } = supabase.storage.from('avatars').getPublicUrl(path)
      const avatarUrl = publicData.publicUrl + '?v=' + Date.now()
      const { data, error } = await supabase.auth.updateUser({ data: { avatar_url: avatarUrl, avatar_path: path } })
      if (error) throw error
      const { error: profileError } = await supabase.from('user_profiles').upsert({
        user_id: user.id, username: data.user.user_metadata?.username || username || null,
        avatar_url: avatarUrl, updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' })
      if (profileError) throw profileError
      if (oldPath && oldPath !== path) await supabase.storage.from('avatars').remove([oldPath])
      setUser(data.user)
      setNotice('Аватар успешно обновлён.')
      if (tab === 'market') await loadMarketplace()
    } catch (error) {
      setNotice('Не удалось загрузить аватар: ' + (error.message || 'ошибка'))
    } finally {
      setAvatarBusy(false)
    }
  }

  async function removeAvatar() {
    if (!user || avatarBusy || !user.user_metadata?.avatar_path) return
    setAvatarBusy(true)
    try {
      const path = user.user_metadata.avatar_path
      const { error: removeError } = await supabase.storage.from('avatars').remove([path])
      if (removeError) throw removeError
      const { data, error } = await supabase.auth.updateUser({ data: { avatar_url: null, avatar_path: null } })
      if (error) throw error
      const { error: profileError } = await supabase.from('user_profiles').upsert({
        user_id: user.id, username: data.user.user_metadata?.username || username || null,
        avatar_url: null, updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' })
      if (profileError) throw profileError
      setUser(data.user)
      setNotice('Аватар удалён.')
      if (tab === 'market') await loadMarketplace()
    } catch (error) {
      setNotice('Не удалось удалить аватар: ' + (error.message || 'ошибка'))
    } finally {
      setAvatarBusy(false)
    }
  }

  async function savePushPreference(enabled) {
    if (!user || pushBusy) return
    setPushBusy(true)
    try {
      if (enabled) {
        if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
          throw new Error('Этот браузер не поддерживает push-уведомления. Попробуйте установить приложение и открыть его в Chrome.')
        }
        let permission = Notification.permission
        if (permission !== 'granted') permission = await Notification.requestPermission()
        if (permission !== 'granted') {
          const { data, error } = await supabase.auth.updateUser({ data: {
            push_notifications_enabled: false,
            push_consent_status: 'declined',
            push_consent_at: new Date().toISOString()
          } })
          if (error) throw error
          setUser(data.user)
          setPushEnabled(false)
          setPushPromptOpen(false)
          setNotice('Разрешение на уведомления не выдано. Вы сможете изменить выбор в настройках профиля.')
          return
        }
        if (pushServerReady) {
          const registration = await navigator.serviceWorker.ready
          let subscription = await registration.pushManager.getSubscription()
          if (!subscription) {
            subscription = await registration.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: urlBase64ToUint8Array(import.meta.env.VITE_VAPID_PUBLIC_KEY)
            })
          }
          const { error: saveError } = await supabase.from('push_subscriptions').upsert({
            user_id: user.id,
            endpoint: subscription.endpoint,
            subscription: subscription.toJSON(),
            updated_at: new Date().toISOString()
          }, { onConflict: 'user_id,endpoint' })
          if (saveError) throw saveError
        }
      } else {
        if (pushServerReady && user) {
          const { error } = await supabase.from('push_subscriptions').delete().eq('user_id', user.id)
          if (error) console.warn('Не удалось удалить подписки push:', error.message)
        }
        if ('serviceWorker' in navigator) {
          const registration = await navigator.serviceWorker.getRegistration(`${import.meta.env.BASE_URL}`)
          const subscription = await registration?.pushManager?.getSubscription()
          if (subscription) await subscription.unsubscribe()
        }
      }

      const { data, error } = await supabase.auth.updateUser({ data: {
        push_notifications_enabled: enabled,
        push_consent_status: enabled ? 'accepted' : 'declined',
        push_consent_at: new Date().toISOString()
      } })
      if (error) throw error
      setUser(data.user)
      setPushEnabled(enabled)
      setPushPromptOpen(false)
      setNotice(enabled
        ? (pushServerReady ? 'Push-уведомления включены на этом устройстве.' : 'Согласие сохранено. Сервер отправки push-уведомлений ещё не настроен; получение сообщений начнёт работать после его подключения.')
        : 'Push-уведомления отключены.')
    } catch (error) {
      console.error('Ошибка настройки push-уведомлений:', error)
      setNotice('Не удалось изменить настройки уведомлений: ' + (error.message || 'ошибка'))
    } finally {
      setPushBusy(false)
    }
  }

  useEffect(() => {
    const handler = e => {
      e.preventDefault()
      setInstallPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', handler)
    const installedHandler = () => { setIsInstalled(true); setInstallPrompt(null) }
    window.addEventListener('appinstalled', installedHandler)
    setIsInstalled(window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true)

    if ('serviceWorker' in navigator) {
      // Register the worker without forcing a page reload on controller changes.
      // Automatic reloads here can cause repeated flashing in installed PWAs.
      navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL })
        .catch(error => console.error('Не удалось зарегистрировать Service Worker:', error))
    }

    if ('caches' in window) {
      caches.keys()
        .then(keys => Promise.all(
          keys.filter(key => key.startsWith('vortex-cards-')).map(key => caches.delete(key))
        ))
        .catch(error => console.error('Ошибка очистки кэша:', error))
    }

    try {
      let sessionId = sessionStorage.getItem('vortex-visit-session')
      if (!sessionId) { sessionId = crypto.randomUUID(); sessionStorage.setItem('vortex-visit-session', sessionId) }
      supabase.from('site_visits').insert({ path: location.pathname, session_id: sessionId, language }).then(({ error }) => { if (error) console.warn('Не удалось записать посещение:', error.message) })
    } catch (error) { console.warn('Аналитика посещений недоступна:', error) }

    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (error) throw error
        setUser(data.session?.user || null)
        if (data.session?.user) setTab('home')
        setAuthLoading(false)
      })
      .catch(error => {
        console.error('Ошибка получения сессии:', error)
        setNotice('Не удалось проверить вход: ' + (error.message || 'ошибка соединения'))
        setAuthLoading(false)
      })

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user || null)
      if (event === 'SIGNED_IN') setTab('home')
      if (event === 'SIGNED_OUT') setTab('home')
      setAuthLoading(false)
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('reset')
        setPassword('')
        setPasswordConfirm('')
        setNotice('Введите новый пароль для аккаунта.')
        setTab('profile')
        setPublicAuthOpen(true)
      }
    })

    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
      window.removeEventListener('appinstalled', installedHandler)
      authListener.subscription.unsubscribe()
    }
  }, [])

  const translations = {
  "uk": {
    "Продам": "Продам",
    "Куплю": "Куплю",
    "Скачать приложение": "Завантажити застосунок",
    "Маленькие суммы.": "Малі суми.",
    "Понятный обмен.": "Зрозумілий обмін.",
    "Доска объявлений для покупки и продажи криптовалюты. Размещайте предложения от эквивалента $1 — без лишних разделов и сложных условий.": "Дошка оголошень для купівлі та продажу криптовалюти. Розміщуйте пропозиції від еквівалента $1 — без зайвих розділів і складних умов.",
    "Создать аккаунт": "Створити обліковий запис",
    "Войти": "Увійти",
    "Объявления модерируются. Поддержка — внутри платформы.": "Оголошення модеруються. Підтримка — усередині платформи.",
    "ОБМЕН ОТ $1": "ОБМІН ВІД $1",
    "ПРОДАМ · КУПЛЮ": "ПРОДАМ · КУПЛЮ",
    "ПОДДЕРЖКА КОМАНДЫ": "ПІДТРИМКА КОМАНДИ",
    "КАК ЭТО РАБОТАЕТ": "ЯК ЦЕ ПРАЦЮЄ",
    "Всё просто — три шага": "Усе просто — три кроки",
    "Только необходимые функции для небольших криптовалютных сумм.": "Лише необхідні функції для невеликих сум у криптовалюті.",
    "1. Создайте аккаунт": "1. Створіть обліковий запис",
    "Зарегистрируйтесь, чтобы размещать объявления и управлять ими.": "Зареєструйтеся, щоб розміщувати оголошення та керувати ними.",
    "2. Выберите направление": "2. Оберіть напрям",
    "Опубликуйте объявление «Продам» или «Куплю», укажите валюту, сеть и сумму.": "Опублікуйте оголошення «Продам» або «Куплю», вкажіть валюту, мережу та суму.",
    "3. Получите поддержку": "3. Отримайте підтримку",
    "Объявления проходят модерацию. Для вопросов и жалоб есть внутренняя служба поддержки. Прямого общения между пользователями нет.": "Оголошення проходять модерацію. Для запитань і скарг доступна внутрішня служба підтримки. Прямого спілкування між користувачами немає.",
    "МИНИМУМ ЛИШНЕГО": "НІЧОГО ЗАЙВОГО",
    "Начните с небольшого обмена": "Почніть із невеликого обміну",
    "Минимальная сумма объявления — эквивалент 1 доллара США. Платформа не хранит и не переводит криптовалюту.": "Мінімальна сума оголошення — еквівалент 1 долара США. Платформа не зберігає та не переказує криптовалюту.",
    "Зарегистрироваться": "Зареєструватися",
    "100¢ЕНТОВ не хранит и не переводит криптовалюту. Не отправляйте seed-фразы и приватные ключи.": "100¢ЕНТОВ не зберігає та не переказує криптовалюту. Не надсилайте seed-фрази та приватні ключі.",
    "Назад к объявлениям": "Назад до оголошень",
    "Активное объявление": "Активне оголошення",
    "Предложение 100¢ЕНТОВ": "Пропозиція 100¢ЕНТОВ",
    "Подробная информация об объявлении": "Докладна інформація про оголошення",
    "Продавец": "Продавець",
    "Количество юнитов": "Кількість юнітів",
    "Цена за один юнит": "Ціна за один юніт",
    "Стоимость всего предложения": "Вартість усієї пропозиції",
    "Дата размещения": "Дата розміщення",
    "Номера юнитов": "Номери юнітів",
    "Будут показаны после синхронизации реестра": "Будуть показані після синхронізації реєстру",
    "Объявление размещено пользователем": "Оголошення розміщене користувачем",
    "Покупка и расчёты станут доступны после подключения безопасного механизма сделки.": "Купівля та розрахунки стануть доступні після підключення безпечного механізму угоди.",
    "Подробнее": "Детальніше",
    "Страницы объявлений": "Сторінки оголошень",
    "Страница": "Сторінка",
    "из": "з",
    "Далее": "Далі",
    "Удалить объявление": "Видалити оголошення",
    "Удалить это объявление? Юниты вернутся в вашу коллекцию.": "Видалити це оголошення? Юніти повернуться до вашої колекції.",
    "Объявление удалено. Юниты возвращены в вашу коллекцию.": "Оголошення видалено. Юніти повернено до вашої колекції.",
    "Не удалось удалить объявление: ": "Не вдалося видалити оголошення: ",
    "Обзор": "Огляд",
    "Юниты": "Юніти",
    "Маркетплейс": "Маркетплейс",
    "Ищу карточку": "Шукаю картку",
    "Размещайте запросы на карточки, которых не хватает в вашей коллекции. Изучайте доступные объявления и информацию о предложениях.": "Публікуйте запити на картки, яких бракує у вашій колекції. Переглядайте доступні оголошення та інформацію про пропозиції.",
    "Создайте объявление": "Створіть оголошення",
    "Укажите номер карточки, количество и желаемую цену.": "Вкажіть номер картки, кількість і бажану ціну.",
    "Изучите предложение": "Перегляньте пропозицію",
    "Проверьте информацию и условия объявления.": "Перевірте інформацію та умови оголошення.",
    "Завершите сделку на маркетплейсе": "Завершіть угоду на маркетплейсі",
    "Продавец размещает карточку на маркетплейсе. Оплата и передача проходят только там.": "Продавець розміщує картку на маркетплейсі. Оплата й передавання відбуваються лише там.",
    "Раздел готовится к запуску": "Розділ готується до запуску",
    "Раздел запросов и объявления о карточках готовятся к запуску.": "Розділ запитів та оголошень про картки готується до запуску.",
    "Функция пока не активна": "Функція поки не активна",
    "Покупка и продажа карточек будут доступны после запуска маркетплейса 100¢ЕНТОВ.": "Купівля та продаж карток стануть доступними після запуску маркетплейсу 100¢ЕНТОВ.",
    "Рефералы": "Реферали",
    "Профиль": "Профіль",
    "Поддержка": "Підтримка",
    "100¢ЕНТОВ · МАЛЕНЬКИЕ СУММЫ": "100¢ЕНТОВ · МАЛІ СУМИ",
    "Администрирование": "Адміністрування",
    "МЕНЮ": "МЕНЮ",
    "Установить": "Встановити",
    "Скачать приложение 100¢ЕНТОВ": "Завантажити застосунок 100¢ЕНТОВ",
    "Установите приложение на устройство": "Встановіть застосунок на свій пристрій",
    "Откройте меню браузера и выберите «Добавить на главный экран» или «Установить приложение».": "Відкрийте меню браузера та виберіть «Додати на головний екран» або «Встановити застосунок».",
    "Приложение уже установлено": "Застосунок уже встановлено",
    "Приложение установлено": "Застосунок встановлено",
    "Установка приложения запущена": "Встановлення застосунку розпочато",
    "100¢ЕНТОВ · МАЛЕНЬКИЕ СУММЫ": "100¢ЕНТОВ · МАЛІ СУМИ",
    "Вход или регистрация": "Вхід або реєстрація",
    "Панель администратора": "Панель адміністратора",
    "Статистика посещаемости": "Статистика відвідуваності",
    "Языки сайта": "Мови сайту",
    "Администратор": "Адміністратор",
    "Закрыть": "Закрити",
    "Одна единица.": "Один юніт.",
    "Своя ценность.": "Власна цінність.",
    "Управляй юнитами, приглашай друзей и торгуй на P2P-маркетплейсе 100¢ЕНТОВ.": "Керуй юнітами, запрошуй друзів і торгуй на P2P-маркетплейсі 100¢ЕНТОВ.",
    "Открыть маркетплейс": "Відкрити маркетплейс",
    "МОИ ЮНИТЫ": "МОЇ ЮНІТИ",
    "РЕФЕРАЛЫ": "РЕФЕРАЛИ",
    "БЫСТРЫЕ ДЕЙСТВИЯ": "ШВИДКІ ДІЇ",
    "Мои юниты": "Мої юніти",
    "Баланс и переводы": "Баланс і перекази",
    "P2P-рынок": "P2P-ринок",
    "Покупка и продажа": "Купівля та продаж",
    "Пригласить друга": "Запросити друга",
    "Получить юнит": "Отримати юнит",
    "ДОСТУПНЫЙ БАЛАНС": "ДОСТУПНИЙ БАЛАНС",
    "Передать юниты": "Передати юніти",
    "Выполняется...": "Виконується...",
    "Перевести юниты другому пользователю": "Переказати юніти іншому користувачу",
    "Укажите email получателя и количество свободных юнитов. Юниты, выставленные на маркетплейс, передать нельзя.": "Вкажіть email отримувача та кількість вільних юнітів. Юніти, виставлені на маркетплейсі, передати не можна.",
    "В демонстрационном режиме переводы не выполняются.": "У демонстраційному режимі перекази не виконуються.",
    "Email или ID получателя": "Email або ID отримувача",
    "Количество юнитов": "Кількість юнитів",
    "Передать": "Передати",
    "P2P маркетплейс": "P2P маркетплейс",
    "Пользователи устанавливают собственные цены.": "Користувачі встановлюють власні ціни.",
    "Создать объявление": "Створити оголошення",
    "Количество": "Кількість",
    "Цена за юнит": "Ціна за юнит",
    "Выставить": "Виставити",
    "АКТИВНЫЕ ОБЪЯВЛЕНИЯ": "АКТИВНІ ОГОЛОШЕННЯ",
    "юнитов доступно": "юнитів доступно",
    "за юнит": "за юнит",
    "Купить": "Купити",
    "Расти вместе с VORTEX": "Рости разом із VORTEX",
    "ПРИГЛАШЕНО": "ЗАПРОШЕНО",
    "НАГРАДА": "ВИНАГОРОДА",
    "Аккаунт": "Обліковий запис",
    "Выйти": "Вийти",
    "Пароль": "Пароль",
    "Подождите...": "Зачекайте...",
    "Войти": "Увійти",
    "Создать аккаунт": "Створити обліковий запис",
    "Финансовый кабинет": "Фінансовий кабінет",
    "Баланс по активам": "Баланс за активами",
    "Последние финансовые операции": "Останні фінансові операції",
    "Финансовых операций пока нет.": "Фінансових операцій поки немає.",
    "Заявки на пополнение": "Заявки на поповнення",
    "Заявки на вывод": "Заявки на виведення",
    "Заявки на обмен в VTX": "Заявки на обмін у VTX",
    "Заявок нет.": "Заявок немає.",
    "Обновить финансовые данные": "Оновити фінансові дані",
    "Ваши юниты, зарегистрированные в реестре 100¢ЕНТОВ.": "Ваші юніти, зареєстровані в реєстрі VORTEX.",
    "карточек": "юнитів",
    "Пока нет юнитов": "Поки немає юнитів",
    "Когда юниты будут выпущены и закреплены за вашим аккаунтом, они появятся здесь.": "Коли юніти буде випущено та закріплено за вашим обліковим записом, вони з’являться тут.",
    "Обновить юниты": "Оновити юніти",
    "На продаже": "На продажу",
    "Зарезервирована": "Зарезервована",
    "Продана": "Продана",
    "Владелец": "Власник",
    "Проверка прав доступа...": "Перевірка прав доступу...",
    "Войдите в аккаунт": "Увійдіть в обліковий запис",
    "Доступ закрыт. У вас нет прав администратора.": "Доступ закрито. У вас немає прав адміністратора.",
    "Права администратора подтверждены. Ниже отображаются данные из базы Supabase.": "Права адміністратора підтверджено. Нижче відображено дані з бази Supabase.",
    "Обновление...": "Оновлення...",
    "Обновить данные": "Оновити дані",
    "ВСЕ ПОСЕЩЕНИЯ": "УСІ ВІДВІДУВАННЯ",
    "СЕГОДНЯ": "СЬОГОДНІ",
    "ЗА 7 ДНЕЙ": "ЗА 7 ДНІВ",
    "УНИКАЛЬНЫЕ СЕССИИ · 7 ДНЕЙ": "УНІКАЛЬНІ СЕСІЇ · 7 ДНІВ",
    "Обновить статистику": "Оновити статистику",
    "Считаются посещения страниц и анонимные сессии. IP-адреса и личные данные посетителей не сохраняются.": "Враховуються перегляди сторінок та анонімні сесії. IP-адреси й особисті дані відвідувачів не зберігаються.",
    "Доступные языки интерфейса. Посетитель может выбрать язык в верхней панели; выбор сохраняется на его устройстве.": "Доступні мови інтерфейсу. Відвідувач може вибрати мову у верхній панелі; вибір зберігається на його пристрої.",
    "Записей пока нет.": "Записів поки немає.",
    "Загружаем таблицы базы данных...": "Завантажуємо таблиці бази даних...",

    "Для безопасных переводов требуется подключённая серверная операция Supabase.": "Для безпечних переказів потрібна підключена серверна операція Supabase.",
    "Показаны демонстрационные объявления. Реальные расчёты, резервирование юнитов и удержание комиссии пока не подключены.": "Показано демонстраційні оголошення. Реальні розрахунки, резервування юнитів та утримання комісії поки не підключені.",
    "Пригласивший получает 1 дополнительный юнит после подтверждённой регистрации реферала. Новый пользователь получает стартовый юнит.": "Той, хто запросив, отримує 1 додатковий юніт після підтвердженої реєстрації реферала. Новий користувач отримує стартовий юніт.",
    "Ссылка скопирована": "Посилання скопійовано",
    "Не удалось скопировать ссылку": "Не вдалося скопіювати посилання",
    "Загрузка данных...": "Завантаження даних...",
    "Загрузка юнитов...": "Завантаження юнитів...",
    "Юниты пока не удалось загрузить.": "Не вдалося завантажити юніти.",
    "Ошибка загрузки:": "Помилка завантаження:",
    "Сумма не указана": "Суму не вказано",
    "Показано записей:": "Показано записів:",
    "юнитов доступно": "юнитів доступно",
    "за юнит": "за юнит",
    "100¢ЕНТОВ · МАЛЕНЬКИЕ СУММЫ": "100¢ЕНТОВ · МАЛІ СУМИ",
    "Зарегистрироваться": "Зареєструватися",
    "100¢ЕНТОВ — платформа уникальных цифровых юнитов и NFT. Создай аккаунт, управляй своими юнитами и открывай новые возможности.": "100¢ЕНТОВ — цифрова платформа юнитів. Створіть обліковий запис, керуйте своїми юнітами та відкривайте можливості платформи.",
    "У меня уже есть аккаунт": "У мене вже є обліковий запис",
    "Юниты и NFT": "Цифрові юніти",
    "Создавай коллекции и управляй уникальными цифровыми юнитами.": "Особистий кабінет і керування юнітами після входу.",
    "P2P-маркетплейс": "P2P-маркетплейс",
    "Просмотр предложений и торговые функции для пользователей.": "Перегляд пропозицій і торгові функції для користувачів.",
    "Сообщество": "Спільнота",
    "Приглашайте друзей и развивайтесь вместе с VORTEX.": "Запрошуйте друзів і розвивайтеся разом із VORTEX.",
    "Регистрация 100¢ЕНТОВ": "Реєстрація 100¢ЕНТОВ",
    "Восстановление пароля": "Відновлення пароля",
    "Новый пароль": "Новий пароль",
    "Вход в аккаунт": "Вхід до облікового запису",
    "Отправить ссылку": "Надіслати посилання",
    "Вернуться ко входу": "Повернутися до входу",
    "Повторите новый пароль": "Повторіть новий пароль",
    "Сохранить новый пароль": "Зберегти новий пароль",
    "Отправляем...": "Надсилаємо...",
    "Сохраняем...": "Зберігаємо...",
    "Забыли пароль?": "Забули пароль?",
    "Уже есть аккаунт? Войти": "Вже маєте обліковий запис? Увійти",
    "Нет аккаунта? Зарегистрироваться": "Немає облікового запису? Зареєструватися",
    "Email получателя": "Email отримувача",
    "Передать можно только свободные юниты. Юниты, выставленные на маркетплейс, заблокированы для перевода до снятия объявления с продажи.": "Передавати можна лише вільні юніти. Юніти, виставлені на маркетплейс, заблоковані для переказу, доки оголошення не буде знято з продажу.",
    "Перевести другому пользователю": "Переказати іншому користувачу",
    "Данные загружаются из Supabase. Балансы рассчитываются по записям финансового журнала; заявки сами по себе не означают поступление или выплату средств.": "Дані завантажуються із Supabase. Баланси розраховуються за записами фінансового журналу; заявки самі по собі не означають надходження чи виплату коштів.",
    "Имя пользователя (псевдоним)": "Ім’я користувача (псевдонім)",
    "Например, VORTEX": "Наприклад, VORTEX",
    "Придумайте любое имя. Не указывайте здесь email или настоящее имя, если хотите сохранить приватность.": "Придумайте будь-яке ім’я. Не вказуйте тут email або справжнє ім’я, якщо хочете зберегти приватність.",
    "Сохранить имя пользователя": "Зберегти ім’я користувача",
    "Email аккаунта (виден только вам):": "Email облікового запису (видно лише вам):",
    "Push-уведомления": "Push-сповіщення",
    "Получать важные сообщения 100¢ЕНТОВ на этом устройстве.": "Отримувати важливі повідомлення 100¢ЕНТОВ на цьому пристрої.",
    "Разрешение сохраняется. Сервер отправки будет подключён отдельно.": "Дозвіл зберігається. Сервер надсилання буде підключено окремо.",
    "Получать push-уведомления": "Отримувати push-сповіщення",
    "Удалить аккаунт": "Видалити обліковий запис",
    "Удалить аккаунт навсегда?": "Видалити обліковий запис назавжди?",
    "Будет удалена ваша учётная запись 100¢ЕНТОВ и связанные с ней данные. Доступ к аккаунту с сайта и установленного приложения прекратится. Это действие нельзя отменить.": "Ваш обліковий запис 100¢ЕНТОВ і пов’язані з ним дані буде видалено. Доступ до облікового запису із сайту та встановленого застосунку буде припинено. Цю дію неможливо скасувати.",
    "Если у вас есть юниты, объявления или финансовая история, они также могут быть удалены вместе с аккаунтом.": "Ваші юніти, оголошення та фінансова історія також можуть бути видалені разом з обліковим записом.",
    "Для подтверждения напишите УДАЛИТЬ": "Для підтвердження введіть ВИДАЛИТИ",
    "Отмена": "Скасувати",
    "Удаляем...": "Видаляємо...",
    "Удалить навсегда": "Видалити назавжди",
    "Укажите email, который использовали при регистрации. Мы отправим на него ссылку для восстановления доступа.": "Вкажіть email, який ви використовували під час реєстрації. Ми надішлемо на нього посилання для відновлення доступу.",
    "Придумайте новый пароль для своего аккаунта.": "Придумайте новий пароль для свого облікового запису.",
    "Скрыть пароль": "Приховати пароль",
    "Показать пароль": "Показати пароль",
      "Редкие карточки": "Рідкісні картки",
    "COLLECTOR ARCHIVE": "КОЛЕКЦІЙНИЙ АРХІВ",
    "Коллекционные номера, ограниченные тиражи и история карточек 100¢ЕНТОВ.": "Колекційні номери, обмежені тиражі та історія карток 100¢ЕНТОВ.",
    "Резерв основателей": "Резерв засновників",
    "Ограниченные серии": "Обмежені серії",
    "Галерея": "Галерея",
    "Моя коллекция": "Моя колекція",
    "Комплекты": "Комплекти",
    "История": "Історія",
    "Категории редкости": "Категорії рідкісності",
    "Предварительная структура коллекционного архива": "Попередня структура колекційного архіву",
    "Легендарные": "Легендарні",
    "Элитные номера": "Елітні номери",
    "Коллекционные номера": "Колекційні номери",
    "Специальные серии": "Спеціальні серії",
    "Самые редкие первые номера. В дальнейшем могут быть переданы пользователям.": "Найрідкісніші перші номери. Надалі можуть бути передані користувачам.",
    "Особые карточки с отдельными ограниченными тиражами.": "Особливі картки з окремими обмеженими тиражами.",
    "Редкость определяется установленным тиражом каждого номера.": "Рідкісність визначається встановленим тиражем кожного номера.",
    "Отдельные тематические выпуски с собственными правилами и тиражами.": "Окремі тематичні випуски з власними правилами та тиражами.",
    "Правило тиража": "Правило тиражу",
    "У каждого номера заранее задаётся максимальное количество экземпляров. После утверждения тираж не увеличивается. Одинаковые номера могут существовать в пределах этого тиража.": "Для кожного номера заздалегідь встановлюється максимальна кількість примірників. Після затвердження тираж не збільшується. Однакові номери можуть існувати в межах цього тиражу.",
    "Здесь будут отображаться редкие карточки, которыми владеет пользователь. Подключение реестра карточек будет выполнено отдельным этапом.": "Тут відображатимуться рідкісні картки, якими володіє користувач. Реєстр карток буде підключено окремим етапом.",
    "Здесь появятся собранные наборы, например из трёх заданных номеров. Условия комплектов и возможного выкупа будут опубликованы до запуска.": "Тут з’являться зібрані набори, наприклад із трьох визначених номерів. Умови комплектів і можливого викупу буде оприлюднено до запуску.",
    "Здесь будет доступна история выпуска и смены владельцев каждой карточки после подключения реестра.": "Тут буде доступна історія випуску та зміни власників кожної картки після підключення реєстру.",
    "Административное управление резервом 001–010, тиражами и передачами будет добавлено в отдельную панель после утверждения правил выпуска.": "Адміністративне керування резервом 001–010, тиражами та передаванням буде додано до окремої панелі після затвердження правил випуску.",
    "Раздел создан как коллекционный каталог. Продажа, аукцион и денежный выкуп здесь пока не активны.": "Розділ створено як колекційний каталог. Продаж, аукціон і грошовий викуп тут поки не активні.",
    "Разделы редких карточек": "Розділи рідкісних карток",

    "Настройки профиля": "Налаштування профілю",
    "Назад": "Назад",
    "Пользователь": "Користувач",
    "Фото профиля": "Фото профілю",
    "Загрузите изображение JPG, PNG или WEBP до 5 МБ. Его увидят другие пользователи.": "Завантажте зображення JPG, PNG або WEBP до 5 МБ. Його побачать інші користувачі.",
    "Загружаем...": "Завантаження...",
    "Изменить фото": "Змінити фото",
    "Загрузить аватар": "Завантажити аватар",
    "Удалить": "Видалити",
    "Аватар профиля": "Аватар профілю",
    "История операций": "Історія операцій",
    "Пополнения": "Поповнення",
    "Выводы": "Виведення",
    "Обмен VTX": "Обмін VTX",
    "Пополнение": "Поповнення",
    "Вывод": "Виведення",
    "Пополнений пока нет.": "Поповнень поки немає.",
    "Выводов пока нет.": "Виведень поки немає.",
    "Обменов пока нет.": "Обмінів поки немає.",
    "Статус": "Статус",
    "Комиссия": "Комісія",
    "pending": "Очікує",
    "detected": "Виявлено",
    "confirming": "Підтверджується",
    "confirmed": "Підтверджено",
    "rejected": "Відхилено",
    "expired": "Термін дії минув",
    "under_review": "На перевірці",
    "approved": "Схвалено",
    "processing": "Обробляється",
    "completed": "Завершено",
    "cancelled": "Скасовано",
    "quoted": "Розраховано",
    "Запросы на недостающие карточки": "Запити на відсутні картки",
    "Коллекция и редкие серии": "Колекція та рідкісні серії",
    "Пригласить друга и награды": "Запросити друга й отримати винагороди",
    "Личные данные и настройки": "Особисті дані та налаштування",
    "Связаться со службой поддержки": "Зв’язатися зі службою підтримки",
    "Управление платформой": "Керування платформою",
    "ЦИФРОВАЯ ПЛАТФОРМА": "ЦИФРОВА ПЛАТФОРМА",
    "Маленькие суммы.": "Малі суми.",
    "Больше возможностей.": "Більше можливостей.",
    "Простая площадка для объявлений о покупке и продаже криптовалюты. Размещайте предложения от $1 и самостоятельно договаривайтесь с другими участниками.": "Майданчик оголошень для купівлі та продажу криптовалюти. Розміщуйте пропозиції від $1. Прямого спілкування між користувачами немає — для запитань доступна служба підтримки.",
    "Перейти к микрообмену": "Перейти до мікрообміну",
    "Мой кабинет": "Мій кабінет",
    "Связаться с нами": "Зв’язатися з нами",
    "Прозрачные условия и понятная история операций": "Прозорі умови та зрозуміла історія операцій",
    "MICRO EXCHANGE": "МІКРООБМІН",
    "PLATFORM FIRST": "СПІЛЬНОТА ПОНАД УСЕ",
    "ПЛАТФОРМА 100¢ЕНТОВ": "ПЛАТФОРМА 100¢ЕНТОВ",
    "Всё важное — в одном месте": "Усе важливе — в одному місці",
    "Удобные инструменты, личный кабинет и поддержка — без лишнего шума.": "Зручні інструменти, особистий кабінет і підтримка — без зайвого шуму та складних інтерфейсів.",
    "Микрообмен": "Мікрообмін",
    "Направление для небольших сумм. Условия и доступность операций будут зависеть от подключения платёжного партнёра.": "Напрям для невеликих сум. Умови та доступність операцій залежатимуть від підключення платіжного партнера.",
    "Подробнее": "Докладніше",
    "Сообщество": "Спільнота",
    "Приглашайте знакомых, знакомьтесь с участниками и следите за развитием платформы.": "Запрошуйте знайомих, знайомтеся з учасниками та стежте за розвитком платформи.",
    "К сообществу": "До спільноти",
    "Личный кабинет": "Особистий кабінет",
    "Ваш профиль, настройки и доступная история активности в одном удобном разделе.": "Ваш профіль, налаштування та доступна історія активності в одному зручному розділі.",
    "Открыть кабинет": "Відкрити кабінет",
    "100¢ЕНТОВ · ВАЖНОЕ": "100¢ЕНТОВ · ВАЖЛИВО",
    "Строим платформу, которой можно доверять": "Створюємо платформу, якій можна довіряти",
    "Перед отправкой средств всегда проверяйте доступность направления, курс, комиссию и реквизиты. Реальные выплаты появятся после подключения проверенного платёжного партнёра.": "Перед надсиланням коштів завжди перевіряйте доступність напряму, курс, комісію та реквізити. Реальні виплати з’являться після підключення перевіреного платіжного партнера.",
    "Поддержка": "Підтримка",

    "COMMUNITY": "СПІЛЬНОТА",
    "PERSONAL SPACE": "ОСОБИСТИЙ ПРОСТІР",

    "Участник VORTEX": "Учасник VORTEX",
    "Аккаунт активен": "Обліковий запис активний",
    "Настройки профиля": "Налаштування профілю",
    "Обновляем...": "Оновлюємо...",
    "Обновить данные": "Оновити дані",
    "Микрообмен": "Мікрообмін",
    "Записей в финансовом журнале": "Записів у фінансовому журналі",
    "Операции аккаунта": "Операції облікового запису",
    "Реферальные приглашения": "Реферальні запрошення",
    "Приглашённые участники": "Запрошені учасники",
    "Заявки на пополнение": "Заявки на поповнення",
    "История запросов": "Історія запитів",
    "Заявки на вывод и обмен": "Заявки на виведення та обмін",
    "ACTIVITY": "АКТИВНІСТЬ",
    "История операций": "Історія операцій",
    "Журнал": "Журнал",
    "Обмены": "Обміни",
    "Загружаем историю операций...": "Завантажуємо історію операцій...",
    "Финансовых операций пока нет.": "Фінансових операцій поки немає.",
    "Заявок на пополнение пока нет.": "Заявок на поповнення поки немає.",
    "Заявок на вывод пока нет.": "Заявок на виведення поки немає.",
    "Заявок на обмен пока нет.": "Заявок на обмін поки немає.",
    "Дата не указана": "Дату не вказано",
    "Сеть не указана": "Мережу не вказано",
    "Операция": "Операція",
    "ACCOUNT SETTINGS": "НАЛАШТУВАННЯ ОБЛІКОВОГО ЗАПИСУ",
    "Фото профиля": "Фото профілю",
    "JPG, PNG или WEBP. Максимальный размер — 5 МБ.": "JPG, PNG або WEBP. Максимальний розмір — 5 МБ.",
    "Загружаем...": "Завантажуємо...",
    "Изменить фото": "Змінити фото",
    "Загрузить аватар": "Завантажити аватар",
    "Имя пользователя": "Ім’я користувача",
    "Введите имя пользователя": "Введіть ім’я користувача",
    "От 2 до 24 символов. Это имя будут видеть другие участники.": "Від 2 до 24 символів. Це ім’я бачитимуть інші учасники.",
    "Сохраняем...": "Зберігаємо...",
    "Сохранить имя пользователя": "Зберегти ім’я користувача",
    "Push-уведомления": "Push-сповіщення",
    "Разрешите уведомления, чтобы получать важные сообщения.": "Дозвольте сповіщення, щоб отримувати важливі повідомлення.",
    "Согласие и разрешение браузера сохраняются. Сервер доставки уведомлений ещё не подключён.": "Згода та дозвіл браузера зберігаються. Сервер надсилання сповіщень ще не підключено.",
    "Включить push-уведомления": "Увімкнути push-сповіщення",
    "ACCOUNT": "ОБЛІКОВИЙ ЗАПИС",
    "Данные аккаунта": "Дані облікового запису",
    "Не указано": "Не вказано",
    "Электронная почта": "Електронна пошта",
    "Дата регистрации": "Дата реєстрації",
    "Доступ к аккаунту защищён авторизацией 100¢ЕНТОВ. Никому не сообщайте пароль и коды подтверждения.": "Доступ до облікового запису захищено авторизацією 100¢ЕНТОВ. Нікому не повідомляйте пароль і коди підтвердження.",
    "Выйти из аккаунта": "Вийти з облікового запису",
    "Удалить аккаунт навсегда?": "Видалити обліковий запис назавжди?",
    "Будет удалена ваша учётная запись 100¢ЕНТОВ и связанные с ней данные. Это действие нельзя отменить.": "Ваш обліковий запис 100¢ЕНТОВ і пов’язані з ним дані буде видалено. Цю дію не можна скасувати.",
    "Для подтверждения введите слово УДАЛИТЬ": "Для підтвердження введіть слово ВИДАЛИТИ",
    "УДАЛИТЬ": "ВИДАЛИТИ",
    "Удаляем...": "Видаляємо...",
    "Удалить навсегда": "Видалити назавжди",
    "Отмена": "Скасувати",
    "Готово": "Готово",
    "Информация отображается из записей вашего аккаунта. Разделы реальных выплат и микрообмена станут доступны после подключения платёжного партнёра.": "Інформація відображається із записів вашого облікового запису. Розділи реальних виплат і мікрообміну стануть доступними після підключення платіжного партнера.",
    "ЛИЧНИЙ КАБІНЕТ": "ОСОБИСТИЙ КАБІНЕТ",
    "ЛИЧНЫЙ КАБИНЕТ": "ОСОБИСТИЙ КАБІНЕТ",
    "Небольшие суммы.": "Невеликі суми.",
    "Большие возможности.": "Великі можливості.",
    "Платформа для небольших сумм, понятных условий и удобного управления аккаунтом.": "Платформа для тих, хто цінує кожну виплату. Стежте за операціями, керуйте обліковим записом і ставайте частиною спільноти 100¢ЕНТОВ.",
    "Начать сейчас": "Почати зараз",
    "Уже есть аккаунт": "Вже маєте обліковий запис",
    "Прозрачные условия. Контроль над аккаунтом. Поддержка.": "Прозорі умови. Контроль облікового запису. Підтримка.",
    "Всё необходимое — в одном пространстве": "Усе необхідне — в одному просторі",
    "Понятные инструменты и личный кабинет — без лишней сложности.": "Зрозумілі інструменти, особистий кабінет і зв’язок зі спільнотою — без зайвої складності.",
    "Прозрачность": "Прозорість",
    "Следите за статусами заявок и историей действий в личном кабинете.": "Стежте за статусами заявок та історією дій в особистому кабінеті.",
    "Изучайте возможности платформы и следите за обновлениями.": "Розвивайтеся разом з учасниками та отримуйте актуальну інформацію про платформу.",
    "Ваш следующий шаг начинается здесь": "Ваш наступний крок починається тут",
    "Создайте аккаунт и познакомьтесь с возможностями платформы.": "Створіть обліковий запис і познайомтеся з можливостями платформи.",
    "DIGITAL PLATFORM": "ЦИФРОВА ПЛАТФОРМА",
    "MOVE SMALL. THINK BIG.": "МАЛІ СУМИ. ВЕЛИКІ МОЖЛИВОСТІ.",
    "MICRO EXCHANGE": "МІКРООБМІН",
    "PLATFORM FIRST": "СПІЛЬНОТА ПОНАД УСЕ",
    "100¢ЕНТОВ · PLATFORM": "100¢ЕНТОВ · ПЛАТФОРМА",
    "Обновления платформы": "Загальний чат",
    "Обновления платформы": "Чат спільноти",
    "Открыть обновления": "Відкрити загальний чат",
    "Информация о 100¢ЕНТОВ": "Місце зустрічей 100¢ЕНТОВ",
    "Новости и полезная информация о платформе 100¢ЕНТОВ в одном месте.": "Спілкуйтеся, ставте запитання, діліться досвідом і допомагайте одне одному. Тут учасники та команда 100¢ЕНТОВ на зв’язку.",
    "Обновления платформы — сердце сообщества": "Загальний чат — серце спільноти",
    "Обмен от $1": "Обмін від $1",
    "Минимальная сумма обмена — эквивалент 1 доллара США.": "Мінімальна сума обміну — еквівалент 1 долара США.",
    "Объявления": "Оголошення",
    "Продам и Куплю": "Продам і Куплю",
    "Размещайте объявления о покупке и продаже криптовалюты от $1.": "Розміщуйте оголошення про купівлю та продаж криптовалюти від $1.",
    "Открыть объявления": "Відкрити оголошення",
    "Личный кабинет": "Особистий кабінет",
    "Управляйте профилем и своими объявлениями.": "Керуйте профілем і власними оголошеннями."
  },
  "en": {
    "Продам": "Sell",
    "Куплю": "Buy",
    "Скачать приложение": "Install app",
    "Маленькие суммы.": "Small amounts.",
    "Понятный обмен.": "Simple exchanges.",
    "Доска объявлений для покупки и продажи криптовалюты. Размещайте предложения от эквивалента $1 — без лишних разделов и сложных условий.": "A board for buying and selling cryptocurrency. Post offers from the equivalent of $1, with clear terms and no clutter.",
    "Создать аккаунт": "Create account",
    "Войти": "Log in",
    "Объявления модерируются. Поддержка — внутри платформы.": "Listings are moderated. Support is available on the platform.",
    "ОБМЕН ОТ $1": "EXCHANGE FROM $1",
    "ПРОДАМ · КУПЛЮ": "SELL · BUY",
    "ПОДДЕРЖКА КОМАНДЫ": "TEAM SUPPORT",
    "КАК ЭТО РАБОТАЕТ": "HOW IT WORKS",
    "Всё просто — три шага": "Three simple steps",
    "Только необходимые функции для небольших криптовалютных сумм.": "Only the essentials for small cryptocurrency amounts.",
    "1. Создайте аккаунт": "1. Create an account",
    "Зарегистрируйтесь, чтобы размещать объявления и управлять ими.": "Register to post and manage your listings.",
    "2. Выберите направление": "2. Choose a listing type",
    "Опубликуйте объявление «Продам» или «Куплю», укажите валюту, сеть и сумму.": "Post a Sell or Buy listing and specify the currency, network, and amount.",
    "3. Получите поддержку": "3. Get support",
    "Объявления проходят модерацию. Для вопросов и жалоб есть внутренняя служба поддержки. Прямого общения между пользователями нет.": "Listings are moderated. Use in-platform support for questions and complaints. Users do not communicate directly with each other.",
    "МИНИМУМ ЛИШНЕГО": "NOTHING EXTRA",
    "Начните с небольшого обмена": "Start with a small exchange",
    "Минимальная сумма объявления — эквивалент 1 доллара США. Платформа не хранит и не переводит криптовалюту.": "The minimum listing value is the equivalent of 1 US dollar. The platform does not store or transfer cryptocurrency.",
    "Зарегистрироваться": "Sign up",
    "100¢ЕНТОВ не хранит и не переводит криптовалюту. Не отправляйте seed-фразы и приватные ключи.": "100¢ЕНТОВ does not store or transfer cryptocurrency. Never share seed phrases or private keys.",
    "Назад к объявлениям": "Back to listings",
    "Активное объявление": "Active listing",
    "Предложение 100¢ЕНТОВ": "100¢ЕНТОВ offer",
    "Подробная информация об объявлении": "Listing details",
    "Продавец": "Seller",
    "Количество юнитов": "Number of units",
    "Цена за один юнит": "Price per unit",
    "Стоимость всего предложения": "Total offer price",
    "Дата размещения": "Date posted",
    "Номера юнитов": "Unit numbers",
    "Будут показаны после синхронизации реестра": "Shown after registry synchronization",
    "Объявление размещено пользователем": "Listed by",
    "Покупка и расчёты станут доступны после подключения безопасного механизма сделки.": "Purchases and payments will be available after the secure transaction system is connected.",
    "Подробнее": "Details",
    "Страницы объявлений": "Listing pages",
    "Страница": "Page",
    "из": "of",
    "Далее": "Next",
    "Удалить объявление": "Delete listing",
    "Удалить это объявление? Юниты вернутся в вашу коллекцию.": "Delete this listing? The units will return to your collection.",
    "Объявление удалено. Юниты возвращены в вашу коллекцию.": "Listing deleted. The units have been returned to your collection.",
    "Не удалось удалить объявление: ": "Could not delete listing: ",
    "Обзор": "Overview",
    "Юниты": "Units",
    "Маркетплейс": "Marketplace",
    "Ищу карточку": "Looking for a card",
    "Размещайте запросы на карточки, которых не хватает в вашей коллекции. Изучайте доступные объявления и информацию о предложениях.": "Post requests for cards missing from your collection. Browse available listings and review the offer details.",
    "Создайте объявление": "Create a request",
    "Укажите номер карточки, количество и желаемую цену.": "Enter the card number, quantity, and desired price.",
    "Изучите предложение": "Review the offer",
    "Проверьте информацию и условия объявления.": "Review the listing information and terms.",
    "Завершите сделку на маркетплейсе": "Complete the deal on the marketplace",
    "Продавец размещает карточку на маркетплейсе. Оплата и передача проходят только там.": "The seller lists the card on the marketplace. Payment and transfer take place there only.",
    "Раздел готовится к запуску": "Coming soon",
    "Раздел запросов и объявления о карточках готовятся к запуску.": "The card request and listing section is being prepared for launch.",
    "Функция пока не активна": "Not active yet",
    "Покупка и продажа карточек будут доступны после запуска маркетплейса 100¢ЕНТОВ.": "Buying and selling cards will be available after the 100¢ЕНТОВ marketplace launches.",
    "Рефералы": "Referrals",
    "Профиль": "Profile",
    "Поддержка": "Support",
    "100¢ЕНТОВ · МАЛЕНЬКИЕ СУММЫ": "VORTEX · COLLECTOR COMMUNITY",
    "Администрирование": "Administration",
    "МЕНЮ": "MENU",
    "Установить": "Install",
    "Скачать приложение 100¢ЕНТОВ": "Download the 100¢ЕНТОВ app",
    "Установите приложение на устройство": "Install the app on your device",
    "Откройте меню браузера и выберите «Добавить на главный экран» или «Установить приложение».": "Open your browser menu and choose “Add to Home screen” or “Install app”.",
    "Приложение уже установлено": "The app is already installed",
    "Приложение установлено": "App installed",
    "Установка приложения запущена": "App installation started",
    "100¢ЕНТОВ · МАЛЕНЬКИЕ СУММЫ": "VORTEX · COLLECTOR COMMUNITY",
    "Вход или регистрация": "Sign in or register",
    "Панель администратора": "Admin panel",
    "Статистика посещаемости": "Traffic statistics",
    "Языки сайта": "Website languages",
    "Администратор": "Administrator",
    "Закрыть": "Close",
    "Одна единица.": "One unit.",
    "Своя ценность.": "Its own value.",
    "Управляй юнитами, приглашай друзей и торгуй на P2P-маркетплейсе 100¢ЕНТОВ.": "Manage units, invite friends, and trade on the VORTEX P2P marketplace.",
    "Открыть маркетплейс": "Open marketplace",
    "МОИ ЮНИТЫ": "MY UNITS",
    "РЕФЕРАЛЫ": "REFERRALS",
    "БЫСТРЫЕ ДЕЙСТВИЯ": "QUICK ACTIONS",
    "Мои юниты": "My units",
    "Баланс и переводы": "Balance and transfers",
    "P2P-рынок": "P2P market",
    "Покупка и продажа": "Buy and sell",
    "Пригласить друга": "Invite a friend",
    "Получить юнит": "Get a UNIT",
    "ДОСТУПНЫЙ БАЛАНС": "AVAILABLE BALANCE",
    "Передать юниты": "Transfer units",
    "Выполняется...": "Transferring...",
    "Перевести юниты другому пользователю": "Transfer units to another user",
    "Укажите email получателя и количество свободных юнитов. Юниты, выставленные на маркетплейс, передать нельзя.": "Enter the recipient’s email and the number of available units. Units listed on the marketplace cannot be transferred.",
    "В демонстрационном режиме переводы не выполняются.": "Transfers are disabled in demo mode.",
    "Email или ID получателя": "Recipient email or ID",
    "Количество юнитов": "Number of units",
    "Передать": "Transfer",
    "P2P маркетплейс": "P2P marketplace",
    "Пользователи устанавливают собственные цены.": "Users set their own prices.",
    "Создать объявление": "Create listing",
    "Количество": "Quantity",
    "Цена за юнит": "Price per UNIT",
    "Выставить": "List for sale",
    "АКТИВНЫЕ ОБЪЯВЛЕНИЯ": "ACTIVE LISTINGS",
    "юнитов доступно": "units available",
    "за юнит": "per UNIT",
    "Купить": "Buy",
    "Расти вместе с VORTEX": "Grow with VORTEX",
    "ПРИГЛАШЕНО": "INVITED",
    "НАГРАДА": "REWARD",
    "Аккаунт": "Account",
    "Выйти": "Sign out",
    "Пароль": "Password",
    "Подождите...": "Please wait...",
    "Войти": "Sign in",
    "Создать аккаунт": "Create account",
    "Финансовый кабинет": "Financial dashboard",
    "Баланс по активам": "Asset balances",
    "Последние финансовые операции": "Recent financial activity",
    "Финансовых операций пока нет.": "No financial activity yet.",
    "Заявки на пополнение": "Deposit requests",
    "Заявки на вывод": "Withdrawal requests",
    "Заявки на обмен в VTX": "Exchange requests to VTX",
    "Заявок нет.": "No requests.",
    "Обновить финансовые данные": "Refresh financial data",
    "Ваши юниты, зарегистрированные в реестре 100¢ЕНТОВ.": "Your units registered in the VORTEX registry.",
    "карточек": "units",
    "Пока нет юнитов": "No units yet",
    "Когда юниты будут выпущены и закреплены за вашим аккаунтом, они появятся здесь.": "Units issued and assigned to your account will appear here.",
    "Обновить юниты": "Refresh units",
    "На продаже": "Listed",
    "Зарезервирована": "Reserved",
    "Продана": "Sold",
    "Владелец": "Owned",
    "Проверка прав доступа...": "Checking access...",
    "Войдите в аккаунт": "Please sign in",
    "Доступ закрыт. У вас нет прав администратора.": "Access denied. You do not have administrator privileges.",
    "Права администратора подтверждены. Ниже отображаются данные из базы Supabase.": "Administrator access confirmed. Supabase data is shown below.",
    "Обновление...": "Refreshing...",
    "Обновить данные": "Refresh data",
    "ВСЕ ПОСЕЩЕНИЯ": "ALL VISITS",
    "СЕГОДНЯ": "TODAY",
    "ЗА 7 ДНЕЙ": "LAST 7 DAYS",
    "УНИКАЛЬНЫЕ СЕССИИ · 7 ДНЕЙ": "UNIQUE SESSIONS · 7 DAYS",
    "Обновить статистику": "Refresh statistics",
    "Считаются посещения страниц и анонимные сессии. IP-адреса и личные данные посетителей не сохраняются.": "Page visits and anonymous sessions are counted. IP addresses and personal visitor data are not stored.",
    "Доступные языки интерфейса. Посетитель может выбрать язык в верхней панели; выбор сохраняется на его устройстве.": "Available interface languages. Visitors can choose a language in the top bar; the choice is saved on their device.",
    "Записей пока нет.": "No records yet.",
    "Загружаем таблицы базы данных...": "Loading database tables...",
    "Зарегистрироваться": "Register",
    "100¢ЕНТОВ — платформа уникальных цифровых юнитов и NFT. Создай аккаунт, управляй своими юнитами и открывай новые возможности.": "100¢ЕНТОВ is a digital UNIT platform. Create an account, manage your units, and explore the platform.",
    "У меня уже есть аккаунт": "I already have an account",
    "Юниты и NFT": "Digital units",
    "Создавай коллекции и управляй уникальными цифровыми юнитами.": "Personal dashboard and UNIT management after signing in.",
    "P2P-маркетплейс": "P2P marketplace",
    "Просмотр предложений и торговые функции для пользователей.": "Browse listings and use trading features.",
    "Сообщество": "Community",
    "Приглашайте друзей и развивайтесь вместе с VORTEX.": "Invite friends and grow together with VORTEX.",
    "Регистрация 100¢ЕНТОВ": "100¢ЕНТОВ registration",
    "Восстановление пароля": "Password recovery",
    "Новый пароль": "New password",
    "Вход в аккаунт": "Sign in",
    "Отправить ссылку": "Send link",
    "Вернуться ко входу": "Back to sign in",
    "Повторите новый пароль": "Confirm new password",
    "Сохранить новый пароль": "Save new password",
    "Отправляем...": "Sending...",
    "Сохраняем...": "Saving...",
    "Забыли пароль?": "Forgot password?",
    "Уже есть аккаунт? Войти": "Already have an account? Sign in",
    "Нет аккаунта? Зарегистрироваться": "No account? Register",

    "Для безопасных переводов требуется подключённая серверная операция Supabase.": "A secure Supabase server operation is required to transfer units.",
    "Показаны демонстрационные объявления. Реальные расчёты, резервирование юнитов и удержание комиссии пока не подключены.": "These are sample listings. Real payments, UNIT reservations, and fee collection are not connected yet.",
    "Пригласивший получает 1 дополнительный юнит после подтверждённой регистрации реферала. Новый пользователь получает стартовый юнит.": "The inviter receives 1 extra UNIT after the referral registration is confirmed. The new user receives a starter UNIT.",
    "Ссылка скопирована": "Link copied",
    "Не удалось скопировать ссылку": "Could not copy the link",
    "Загрузка данных...": "Loading data...",
    "Загрузка юнитов...": "Loading units...",
    "Юниты пока не удалось загрузить.": "Units could not be loaded yet.",
    "Ошибка загрузки:": "Loading error:",
    "Сумма не указана": "Amount not specified",
    "Показано записей:": "Records shown:",
    "юнитов доступно": "units available",
    "за юнит": "per UNIT",
    "100¢ЕНТОВ · МАЛЕНЬКИЕ СУММЫ": "VORTEX · COLLECTOR COMMUNITY",
    "Email получателя": "Recipient email",
    "Передать можно только свободные юниты. Юниты, выставленные на маркетплейс, заблокированы для перевода до снятия объявления с продажи.": "Only available units can be transferred. Units listed on the marketplace are locked until the listing is removed.",
    "Перевести другому пользователю": "Transfer to another user",
    "Данные загружаются из Supabase. Балансы рассчитываются по записям финансового журнала; заявки сами по себе не означают поступление или выплату средств.": "Data is loaded from Supabase. Balances are calculated from ledger entries; requests alone do not mean funds have been received or paid out.",

    "Имя пользователя (псевдоним)": "Username (nickname)",
    "Например, VORTEX": "For example, VORTEX",
    "Придумайте любое имя. Не указывайте здесь email или настоящее имя, если хотите сохранить приватность.": "Choose any username. Do not use your email or real name here if you want to protect your privacy.",
    "Сохранить имя пользователя": "Save username",
    "Email аккаунта (виден только вам):": "Account email (visible only to you):",
    "Разрешение сохраняется. Сервер отправки будет подключён отдельно.": "Your permission is saved. The notification delivery server will be connected separately.",
    "Удалить аккаунт": "Delete account",
    "Удалить аккаунт навсегда?": "Permanently delete account?",
    "Будет удалена ваша учётная запись 100¢ЕНТОВ и связанные с ней данные. Доступ к аккаунту с сайта и установленного приложения прекратится. Это действие нельзя отменить.": "Your 100¢ЕНТОВ account and related data will be deleted. Access from the website and installed app will end. This action cannot be undone.",
    "Если у вас есть юниты, объявления или финансовая история, они также могут быть удалены вместе с аккаунтом.": "Your units, listings, and financial history may also be deleted with your account.",
    "Для подтверждения напишите УДАЛИТЬ": "Type DELETE to confirm",
    "Отмена": "Cancel",
    "Удаляем...": "Deleting...",
    "Удалить навсегда": "Delete permanently",
    "Укажите email, который использовали при регистрации. Мы отправим на него ссылку для восстановления доступа.": "Enter the email address you used to register. We will send a password recovery link to it.",
    "Придумайте новый пароль для своего аккаунта.": "Create a new password for your account.",
    "Новый пароль": "New password",
    "Повторите новый пароль": "Confirm new password",
    "Скрыть пароль": "Hide password",
    "Показать пароль": "Show password",
    "Загрузка данных...": "Loading data...",
    "Ошибка загрузки:": "Loading error:",
    "Загрузка юнитов...": "Loading units...",
    "Юниты пока не удалось загрузить.": "Units could not be loaded yet.",
    "Push-уведомления": "Push notifications",
    "Получать важные сообщения 100¢ЕНТОВ на этом устройстве.": "Receive important 100¢ЕНТОВ messages on this device.",
    "Получать push-уведомления": "Receive push notifications",
      "Редкие карточки": "Rare Cards",
    "COLLECTOR ARCHIVE": "COLLECTOR ARCHIVE",
    "Коллекционные номера, ограниченные тиражи и история карточек 100¢ЕНТОВ.": "Collectible numbers, limited editions, and 100¢ЕНТОВ card history.",
    "Резерв основателей": "Founders’ reserve",
    "Ограниченные серии": "Limited series",
    "Галерея": "Gallery",
    "Моя коллекция": "My collection",
    "Комплекты": "Sets",
    "История": "History",
    "Категории редкости": "Rarity categories",
    "Предварительная структура коллекционного архива": "Preliminary collector archive structure",
    "Легендарные": "Legendary",
    "Элитные номера": "Elite numbers",
    "Коллекционные номера": "Collectible numbers",
    "Специальные серии": "Special series",
    "Самые редкие первые номера. В дальнейшем могут быть переданы пользователям.": "The rarest first numbers. They may be transferred to users in the future.",
    "Особые карточки с отдельными ограниченными тиражами.": "Special cards with their own limited editions.",
    "Редкость определяется установленным тиражом каждого номера.": "Rarity is determined by the fixed edition size of each number.",
    "Отдельные тематические выпуски с собственными правилами и тиражами.": "Separate themed releases with their own rules and edition sizes.",
    "Правило тиража": "Edition rule",
    "У каждого номера заранее задаётся максимальное количество экземпляров. После утверждения тираж не увеличивается. Одинаковые номера могут существовать в пределах этого тиража.": "A maximum number of copies is set for each number in advance. Once approved, the edition size cannot be increased. Identical numbers may exist within that edition limit.",
    "Здесь будут отображаться редкие карточки, которыми владеет пользователь. Подключение реестра карточек будет выполнено отдельным этапом.": "Rare cards owned by the user will appear here. The card registry will be connected in a separate phase.",
    "Здесь появятся собранные наборы, например из трёх заданных номеров. Условия комплектов и возможного выкупа будут опубликованы до запуска.": "Collected sets, such as groups of three specified numbers, will appear here. Set and potential buyback terms will be published before launch.",
    "Здесь будет доступна история выпуска и смены владельцев каждой карточки после подключения реестра.": "The issue and ownership history of each card will be available here once the registry is connected.",
    "Административное управление резервом 001–010, тиражами и передачами будет добавлено в отдельную панель после утверждения правил выпуска.": "Admin controls for the 001–010 reserve, edition sizes, and transfers will be added to a separate panel after the release rules are approved.",
    "Раздел создан как коллекционный каталог. Продажа, аукцион и денежный выкуп здесь пока не активны.": "This section is a collector catalogue. Sales, auctions, and cash buybacks are not active yet.",
    "Разделы редких карточек": "Rare card sections",

    "Настройки профиля": "Profile settings",
    "Назад": "Back",
    "Пользователь": "User",
    "Фото профиля": "Profile photo",
    "Загрузите изображение JPG, PNG или WEBP до 5 МБ. Его увидят другие пользователи.": "Upload a JPG, PNG, or WEBP image up to 5 MB. Other users will be able to see it.",
    "Загружаем...": "Uploading...",
    "Изменить фото": "Change photo",
    "Загрузить аватар": "Upload avatar",
    "Удалить": "Remove",
    "Аватар профиля": "Profile avatar",
    "История операций": "Transaction history",
    "Пополнения": "Deposits",
    "Выводы": "Withdrawals",
    "Обмен VTX": "VTX exchange",
    "Пополнение": "Deposit",
    "Вывод": "Withdrawal",
    "Пополнений пока нет.": "No deposits yet.",
    "Выводов пока нет.": "No withdrawals yet.",
    "Обменов пока нет.": "No exchanges yet.",
    "Статус": "Status",
    "Комиссия": "Fee",
    "pending": "Pending",
    "detected": "Detected",
    "confirming": "Confirming",
    "confirmed": "Confirmed",
    "rejected": "Rejected",
    "expired": "Expired",
    "under_review": "Under review",
    "approved": "Approved",
    "processing": "Processing",
    "completed": "Completed",
    "cancelled": "Cancelled",
    "quoted": "Quoted",
    "Запросы на недостающие карточки": "Requests for missing cards",
    "Коллекция и редкие серии": "Collection and rare series",
    "Пригласить друга и награды": "Invite friends and earn rewards",
    "Личные данные и настройки": "Personal details and settings",
    "Связаться со службой поддержки": "Contact support",
    "Управление платформой": "Platform management",
    "ЦИФРОВАЯ ПЛАТФОРМА": "DIGITAL PLATFORM",
    "Маленькие суммы.": "Small amounts.",
    "Больше возможностей.": "More possibilities.",
    "Пространство для тех, кто ценит каждую выплату. Объединяйте небольшие криптовалютные остатки, следите за заявками и развивайтесь вместе с сообществом 100¢ЕНТОВ.": "A space for people who value every payout. Bring together small cryptocurrency balances, track requests, and grow with the 100¢ЕНТОВ community.",
    "Перейти к микрообмену": "Go to Micro Exchange",
    "Мой кабинет": "My account",
    "Связаться с нами": "Contact us",
    "Прозрачные условия и понятная история операций": "Transparent terms and a clear transaction history",
    "MICRO EXCHANGE": "MICRO EXCHANGE",
    "PLATFORM FIRST": "PLATFORM FIRST",
    "ПЛАТФОРМА 100¢ЕНТОВ": "THE 100¢ЕНТОВ PLATFORM",
    "Всё важное — в одном месте": "Everything you need in one place",
    "Удобные инструменты, личный кабинет и поддержка — без лишнего шума и сложных интерфейсов.": "Useful tools, a personal account, and support — without clutter or complicated interfaces.",
    "Микрообмен": "Micro Exchange",
    "Направление для небольших сумм. Условия и доступность операций будут зависеть от подключения платёжного партнёра.": "A service for small amounts. Terms and transaction availability will depend on integration with a payment partner.",
    "Подробнее": "Learn more",
    "Сообщество": "Community",
    "Приглашайте знакомых, знакомьтесь с участниками и следите за развитием платформы.": "Invite friends, meet other members, and follow the platform’s development.",
    "К сообществу": "Explore community",
    "Личный кабинет": "Personal account",
    "Ваш профиль, настройки и доступная история активности в одном удобном разделе.": "Your profile, settings, and available activity history in one convenient place.",
    "Открыть кабинет": "Open account",
    "100¢ЕНТОВ · ВАЖНОЕ": "100¢ЕНТОВ · IMPORTANT",
    "Строим платформу, которой можно доверять": "Building a platform you can trust",
    "Перед отправкой средств всегда проверяйте доступность направления, курс, комиссию и реквизиты. Реальные выплаты появятся после подключения проверенного платёжного партнёра.": "Before sending funds, always check service availability, the exchange rate, fees, and payment details. Real payouts will become available after a verified payment partner is integrated.",
    "Поддержка": "Support",

    "COMMUNITY": "COMMUNITY",
    "PERSONAL SPACE": "PERSONAL SPACE",

    "Участник VORTEX": "VORTEX Member",
    "Аккаунт активен": "Account active",
    "Настройки профиля": "Profile settings",
    "Обновляем...": "Refreshing...",
    "Обновить данные": "Refresh data",
    "Микрообмен": "Micro-exchange",
    "Записей в финансовом журнале": "Financial ledger entries",
    "Операции аккаунта": "Account transactions",
    "Реферальные приглашения": "Referral invitations",
    "Приглашённые участники": "Invited members",
    "Заявки на пополнение": "Deposit requests",
    "История запросов": "Request history",
    "Заявки на вывод и обмен": "Withdrawal and exchange requests",
    "ACTIVITY": "ACTIVITY",
    "История операций": "Transaction history",
    "Журнал": "Ledger",
    "Обмены": "Exchanges",
    "Загружаем историю операций...": "Loading transaction history...",
    "Финансовых операций пока нет.": "No financial transactions yet.",
    "Заявок на пополнение пока нет.": "No deposit requests yet.",
    "Заявок на вывод пока нет.": "No withdrawal requests yet.",
    "Заявок на обмен пока нет.": "No exchange requests yet.",
    "Дата не указана": "Date not specified",
    "Сеть не указана": "Network not specified",
    "Операция": "Transaction",
    "ACCOUNT SETTINGS": "ACCOUNT SETTINGS",
    "Фото профиля": "Profile photo",
    "JPG, PNG или WEBP. Максимальный размер — 5 МБ.": "JPG, PNG, or WEBP. Maximum size: 5 MB.",
    "Загружаем...": "Uploading...",
    "Изменить фото": "Change photo",
    "Загрузить аватар": "Upload avatar",
    "Имя пользователя": "Username",
    "Введите имя пользователя": "Enter a username",
    "От 2 до 24 символов. Это имя будут видеть другие участники.": "2 to 24 characters. Other members will see this name.",
    "Сохраняем...": "Saving...",
    "Сохранить имя пользователя": "Save username",
    "Push-уведомления": "Push notifications",
    "Разрешите уведомления, чтобы получать важные сообщения.": "Allow notifications to receive important messages.",
    "Согласие и разрешение браузера сохраняются. Сервер доставки уведомлений ещё не подключён.": "Your consent and browser permission are saved. The notification delivery server is not connected yet.",
    "Включить push-уведомления": "Enable push notifications",
    "ACCOUNT": "ACCOUNT",
    "Данные аккаунта": "Account details",
    "Не указано": "Not specified",
    "Электронная почта": "Email address",
    "Дата регистрации": "Registration date",
    "Доступ к аккаунту защищён авторизацией 100¢ЕНТОВ. Никому не сообщайте пароль и коды подтверждения.": "Your account is protected by 100¢ЕНТОВ authentication. Never share your password or verification codes.",
    "Выйти из аккаунта": "Sign out",
    "Удалить аккаунт навсегда?": "Permanently delete your account?",
    "Будет удалена ваша учётная запись 100¢ЕНТОВ и связанные с ней данные. Это действие нельзя отменить.": "Your 100¢ЕНТОВ account and associated data will be deleted. This action cannot be undone.",
    "Для подтверждения введите слово УДАЛИТЬ": "Type DELETE to confirm",
    "УДАЛИТЬ": "DELETE",
    "Удаляем...": "Deleting...",
    "Удалить навсегда": "Delete permanently",
    "Отмена": "Cancel",
    "Готово": "Done",
    "Информация отображается из записей вашего аккаунта. Разделы реальных выплат и микрообмена станут доступны после подключения платёжного партнёра.": "Information is displayed from your account records. Real payout and micro-exchange sections will become available after a payment partner is connected.",
    "ЛИЧНЫЙ КАБИНЕТ": "PERSONAL ACCOUNT",
    "Небольшие суммы.": "Small amounts.",
    "Большие возможности.": "Bigger possibilities.",
    "Платформа для небольших сумм, понятных условий и удобного управления аккаунтом.": "A platform for small amounts, clear terms, and convenient account management.",
    "Начать сейчас": "Get started",
    "Уже есть аккаунт": "I already have an account",
    "Прозрачные условия. Контроль над аккаунтом. Поддержка.": "Clear terms. Account control. Support.",
    "Всё необходимое — в одном пространстве": "Everything you need in one place",
    "Понятные инструменты и личный кабинет — без лишней сложности.": "Straightforward tools and a personal account — without unnecessary complexity.",
    "Прозрачность": "Transparency",
    "Следите за статусами заявок и историей действий в личном кабинете.": "Track request statuses and your activity history in your personal account.",
    "Изучайте возможности платформы и следите за обновлениями.": "Explore platform features and stay up to date.",
    "Ваш следующий шаг начинается здесь": "Your next step starts here",
    "Создайте аккаунт и познакомьтесь с возможностями платформы.": "Create an account and explore the platform.",
    "DIGITAL PLATFORM": "DIGITAL PLATFORM",
    "MOVE SMALL. THINK BIG.": "MOVE SMALL. THINK BIG.",
    "MICRO EXCHANGE": "MICRO EXCHANGE",
    "PLATFORM FIRST": "PLATFORM FIRST",
    "100¢ЕНТОВ · PLATFORM": "100¢ЕНТОВ · PLATFORM",
    "Обновления платформы": "Platform updates",
    "Обновления платформы": "Platform updates",
    "Открыть обновления": "View updates",
    "Информация о 100¢ЕНТОВ": "100¢ЕНТОВ information",
    "Новости и полезная информация о платформе 100¢ЕНТОВ в одном месте.": "News and useful information about the 100¢ЕНТОВ platform in one place.",
    "Обновления платформы — сердце сообщества": "100¢ЕНТОВ news and updates",
    "Обмен от $1": "Exchange from $1",
    "Минимальная сумма обмена — эквивалент 1 доллара США.": "Minimum exchange amount: the equivalent of 1 US dollar.",
    "Объявления": "Listings",
    "Продам и Куплю": "Sell and Buy",
    "Размещайте объявления о покупке и продаже криптовалюты от $1.": "Post cryptocurrency buy and sell listings from $1.",
    "Открыть объявления": "Browse listings",
    "Личный кабинет": "Personal account",
    "Управляйте профилем и своими объявлениями.": "Manage your profile and your listings."
  },
  "de": {
    "Продам": "Verkaufe",
    "Куплю": "Kaufe",
    "Скачать приложение": "App installieren",
    "Маленькие суммы.": "Kleine Beträge.",
    "Понятный обмен.": "Einfacher Tausch.",
    "Доска объявлений для покупки и продажи криптовалюты. Размещайте предложения от эквивалента $1 — без лишних разделов и сложных условий.": "Eine Plattform für Kauf- und Verkaufsangebote von Kryptowährungen ab 1 $ – übersichtlich und ohne unnötige Bereiche.",
    "Создать аккаунт": "Konto erstellen",
    "Войти": "Anmelden",
    "Объявления модерируются. Поддержка — внутри платформы.": "Angebote werden moderiert. Der Support ist direkt auf der Plattform erreichbar.",
    "ОБМЕН ОТ $1": "TAUSCH AB 1 $",
    "ПРОДАМ · КУПЛЮ": "VERKAUFEN · KAUFEN",
    "ПОДДЕРЖКА КОМАНДЫ": "TEAM-SUPPORT",
    "КАК ЭТО РАБОТАЕТ": "SO FUNKTIONIERT ES",
    "Всё просто — три шага": "Ganz einfach – drei Schritte",
    "Только необходимые функции для небольших криптовалютных сумм.": "Nur die wichtigsten Funktionen für kleine Kryptowährungsbeträge.",
    "1. Создайте аккаунт": "1. Konto erstellen",
    "Зарегистрируйтесь, чтобы размещать объявления и управлять ими.": "Registrieren Sie sich, um Angebote zu veröffentlichen und zu verwalten.",
    "2. Выберите направление": "2. Richtung auswählen",
    "Опубликуйте объявление «Продам» или «Куплю», укажите валюту, сеть и сумму.": "Veröffentlichen Sie ein Kauf- oder Verkaufsangebot und geben Sie Währung, Netzwerk und Betrag an.",
    "3. Получите поддержку": "3. Support erhalten",
    "Объявления проходят модерацию. Для вопросов и жалоб есть внутренняя служба поддержки. Прямого общения между пользователями нет.": "Angebote werden moderiert. Bei Fragen oder Beschwerden hilft der interne Support. Nutzer kommunizieren nicht direkt miteinander.",
    "МИНИМУМ ЛИШНЕГО": "AUF DAS WESENTLICHE BESCHRÄNKT",
    "Начните с небольшого обмена": "Starten Sie mit einem kleinen Tausch",
    "Минимальная сумма объявления — эквивалент 1 доллара США. Платформа не хранит и не переводит криптовалюту.": "Der Mindestwert eines Angebots entspricht 1 US-Dollar. Die Plattform verwahrt oder überträgt keine Kryptowährungen.",
    "Зарегистрироваться": "Registrieren",
    "100¢ЕНТОВ не хранит и не переводит криптовалюту. Не отправляйте seed-фразы и приватные ключи.": "100¢ЕНТОВ verwahrt oder überträgt keine Kryptowährungen. Geben Sie niemals Seed-Phrasen oder private Schlüssel weiter.",
    "Назад к объявлениям": "Zurück zu den Angeboten",
    "Активное объявление": "Aktives Angebot",
    "Предложение 100¢ЕНТОВ": "VORTEX-UNIT-Angebot",
    "Подробная информация об объявлении": "Angebotsdetails",
    "Продавец": "Verkäufer",
    "Количество юнитов": "Anzahl der Units",
    "Цена за один юнит": "Preis pro Unit",
    "Стоимость всего предложения": "Gesamtpreis des Angebots",
    "Дата размещения": "Einstelldatum",
    "Номера юнитов": "Unit-Nummern",
    "Будут показаны после синхронизации реестра": "Nach der Synchronisierung des Registers sichtbar",
    "Объявление размещено пользователем": "Eingestellt von",
    "Покупка и расчёты станут доступны после подключения безопасного механизма сделки.": "Käufe und Zahlungen sind nach Einrichtung des sicheren Transaktionssystems verfügbar.",
    "Подробнее": "Details",
    "Страницы объявлений": "Angebotsseiten",
    "Страница": "Seite",
    "из": "von",
    "Далее": "Weiter",
    "Удалить объявление": "Anzeige löschen",
    "Удалить это объявление? Юниты вернутся в вашу коллекцию.": "Diese Anzeige löschen? Die Units werden Ihrer Sammlung zurückgegeben.",
    "Объявление удалено. Юниты возвращены в вашу коллекцию.": "Anzeige gelöscht. Die Units wurden Ihrer Sammlung zurückgegeben.",
    "Не удалось удалить объявление: ": "Anzeige konnte nicht gelöscht werden: ",
    "Обзор": "Übersicht",
    "Юниты": "Units",
    "Маркетплейс": "Marktplatz",
    "Ищу карточку": "Karte gesucht",
    "Размещайте запросы на карточки, которых не хватает в вашей коллекции. Изучайте доступные объявления и информацию о предложениях.": "Stellen Sie Anfragen für Karten ein, die Ihrer Sammlung fehlen. Andere Mitglieder können reagieren und die Bedingungen direkt mit Ihnen besprechen.",
    "Создайте объявление": "Anfrage erstellen",
    "Укажите номер карточки, количество и желаемую цену.": "Geben Sie Kartennummer, Anzahl und Wunschpreis an.",
    "Изучите предложение": "Angebot ansehen",
    "Проверьте информацию и условия объявления.": "Prüfen Sie die Angaben und Bedingungen der Anzeige.",
    "Завершите сделку на маркетплейсе": "Kauf über den Marktplatz abschließen",
    "Продавец размещает карточку на маркетплейсе. Оплата и передача проходят только там.": "Der Verkäufer stellt die Karte auf dem Marktplatz ein. Zahlung und Übergabe erfolgen ausschließlich dort.",
    "Раздел готовится к запуску": "Demnächst verfügbar",
    "Раздел запросов и объявления о карточках готовятся к запуску.": "Anfrageformular, Übersicht und private Nachrichten werden nach Einrichtung der sicheren Speicherung aktiviert. Anfragen und Nachrichten funktionieren derzeit noch nicht.",
    "Функция пока не активна": "Noch nicht aktiv",
    "Покупка и продажа карточек будут доступны после запуска маркетплейса 100¢ЕНТОВ.": "Wichtig: Absprachen sind im Chat möglich, Karten dürfen jedoch nur über den 100¢ЕНТОВ-Marktplatz gekauft und verkauft werden.",
    "Рефералы": "Empfehlungen",
    "Профиль": "Profil",
    "Поддержка": "Support",
    "100¢ЕНТОВ · МАЛЕНЬКИЕ СУММЫ": "VORTEX · SAMMLER-COMMUNITY",
    "Администрирование": "Administration",
    "МЕНЮ": "MENÜ",
    "Установить": "Installieren",
    "Скачать приложение 100¢ЕНТОВ": "100¢ЕНТОВ-App herunterladen",
    "Установите приложение на устройство": "Installieren Sie die App auf Ihrem Gerät",
    "Откройте меню браузера и выберите «Добавить на главный экран» или «Установить приложение».": "Öffnen Sie das Browsermenü und wählen Sie „Zum Startbildschirm hinzufügen“ oder „App installieren“.",
    "Приложение уже установлено": "Die App ist bereits installiert",
    "Приложение установлено": "App installiert",
    "Установка приложения запущена": "App-Installation gestartet",
    "100¢ЕНТОВ · МАЛЕНЬКИЕ СУММЫ": "VORTEX · SAMMLER-COMMUNITY",
    "Вход или регистрация": "Anmelden oder registrieren",
    "Панель администратора": "Adminbereich",
    "Статистика посещаемости": "Besucherstatistik",
    "Языки сайта": "Website-Sprachen",
    "Администратор": "Administrator",
    "Закрыть": "Schließen",
    "Одна единица.": "Eine Einheit.",
    "Своя ценность.": "Eigener Wert.",
    "Управляй юнитами, приглашай друзей и торгуй на P2P-маркетплейсе 100¢ЕНТОВ.": "Verwalte Units, lade Freunde ein und handle auf dem VORTEX-P2P-Marktplatz.",
    "Открыть маркетплейс": "Marktplatz öffnen",
    "МОИ ЮНИТЫ": "MEINE UNITS",
    "РЕФЕРАЛЫ": "EMPFEHLUNGEN",
    "БЫСТРЫЕ ДЕЙСТВИЯ": "SCHNELLZUGRIFFE",
    "Мои юниты": "Meine Units",
    "Баланс и переводы": "Guthaben und Überweisungen",
    "P2P-рынок": "P2P-Markt",
    "Покупка и продажа": "Kaufen und verkaufen",
    "Пригласить друга": "Freund einladen",
    "Получить юнит": "UNIT erhalten",
    "ДОСТУПНЫЙ БАЛАНС": "VERFÜGBARES GUTHABEN",
    "Передать юниты": "Units übertragen",
    "Выполняется...": "Wird übertragen...",
    "Перевести юниты другому пользователю": "Units an einen anderen Nutzer übertragen",
    "Укажите email получателя и количество свободных юнитов. Юниты, выставленные на маркетплейс, передать нельзя.": "Geben Sie die E-Mail-Adresse des Empfängers und die Anzahl der verfügbaren Units ein. Auf dem Marktplatz angebotene Units können nicht übertragen werden.",
    "В демонстрационном режиме переводы не выполняются.": "Im Demomodus sind Übertragungen deaktiviert.",
    "Email или ID получателя": "E-Mail oder Empfänger-ID",
    "Количество юнитов": "Anzahl der Units",
    "Передать": "Übertragen",
    "P2P маркетплейс": "P2P-Marktplatz",
    "Пользователи устанавливают собственные цены.": "Nutzer legen ihre eigenen Preise fest.",
    "Создать объявление": "Anzeige erstellen",
    "Количество": "Menge",
    "Цена за юнит": "Preis pro UNIT",
    "Выставить": "Einstellen",
    "АКТИВНЫЕ ОБЪЯВЛЕНИЯ": "AKTIVE ANGEBOTE",
    "юнитов доступно": "Units verfügbar",
    "за юнит": "pro UNIT",
    "Купить": "Kaufen",
    "Расти вместе с VORTEX": "Wachse mit VORTEX",
    "ПРИГЛАШЕНО": "EINGELADEN",
    "НАГРАДА": "BELOHNUNG",
    "Аккаунт": "Konto",
    "Выйти": "Abmelden",
    "Пароль": "Passwort",
    "Подождите...": "Bitte warten...",
    "Войти": "Anmelden",
    "Создать аккаунт": "Konto erstellen",
    "Финансовый кабинет": "Finanzübersicht",
    "Баланс по активам": "Guthaben nach Assets",
    "Последние финансовые операции": "Letzte Finanztransaktionen",
    "Финансовых операций пока нет.": "Noch keine Finanztransaktionen.",
    "Заявки на пополнение": "Einzahlungsanfragen",
    "Заявки на вывод": "Auszahlungsanfragen",
    "Заявки на обмен в VTX": "Tauschanfragen in VTX",
    "Заявок нет.": "Keine Anfragen.",
    "Обновить финансовые данные": "Finanzdaten aktualisieren",
    "Ваши юниты, зарегистрированные в реестре 100¢ЕНТОВ.": "Ihre im VORTEX-Register erfassten Units.",
    "карточек": "Units",
    "Пока нет юнитов": "Noch keine Units",
    "Когда юниты будут выпущены и закреплены за вашим аккаунтом, они появятся здесь.": "Ausgestellte und Ihrem Konto zugewiesene Units erscheinen hier.",
    "Обновить юниты": "Units aktualisieren",
    "На продаже": "Im Angebot",
    "Зарезервирована": "Reserviert",
    "Продана": "Verkauft",
    "Владелец": "Im Besitz",
    "Проверка прав доступа...": "Zugriffsrechte werden geprüft...",
    "Войдите в аккаунт": "Bitte anmelden",
    "Доступ закрыт. У вас нет прав администратора.": "Zugriff verweigert. Sie haben keine Administratorrechte.",
    "Права администратора подтверждены. Ниже отображаются данные из базы Supabase.": "Administratorrechte bestätigt. Unten werden Supabase-Daten angezeigt.",
    "Обновление...": "Aktualisierung...",
    "Обновить данные": "Daten aktualisieren",
    "ВСЕ ПОСЕЩЕНИЯ": "ALLE BESUCHE",
    "СЕГОДНЯ": "HEUTE",
    "ЗА 7 ДНЕЙ": "LETZTE 7 TAGE",
    "УНИКАЛЬНЫЕ СЕССИИ · 7 ДНЕЙ": "EINZIGARTIGE SITZUNGEN · 7 TAGE",
    "Обновить статистику": "Statistik aktualisieren",
    "Считаются посещения страниц и анонимные сессии. IP-адреса и личные данные посетителей не сохраняются.": "Seitenaufrufe und anonyme Sitzungen werden gezählt. IP-Adressen und persönliche Besucherdaten werden nicht gespeichert.",
    "Доступные языки интерфейса. Посетитель может выбрать язык в верхней панели; выбор сохраняется на его устройстве.": "Verfügbare Oberflächensprachen. Besucher können oben eine Sprache auswählen; die Auswahl wird auf ihrem Gerät gespeichert.",
    "Записей пока нет.": "Noch keine Einträge.",
    "Загружаем таблицы базы данных...": "Datenbanktabellen werden geladen...",
    "Зарегистрироваться": "Registrieren",
    "100¢ЕНТОВ — платформа уникальных цифровых юнитов и NFT. Создай аккаунт, управляй своими юнитами и открывай новые возможности.": "100¢ЕНТОВ ist eine digitale Unitsplattform. Erstelle ein Konto, verwalte deine Units und entdecke die Möglichkeiten der Plattform.",
    "У меня уже есть аккаунт": "Ich habe bereits ein Konto",
    "Юниты и NFT": "Digitale Units",
    "Создавай коллекции и управляй уникальными цифровыми юнитами.": "Persönlicher Bereich und Unitsverwaltung nach der Anmeldung.",
    "P2P-маркетплейс": "P2P-Marktplatz",
    "Просмотр предложений и торговые функции для пользователей.": "Angebote ansehen und Handelsfunktionen nutzen.",
    "Сообщество": "Community",
    "Приглашайте друзей и развивайтесь вместе с VORTEX.": "Lade Freunde ein und entwickle dich gemeinsam mit VORTEX weiter.",
    "Регистрация 100¢ЕНТОВ": "100¢ЕНТОВ-Registrierung",
    "Восстановление пароля": "Passwort wiederherstellen",
    "Новый пароль": "Neues Passwort",
    "Вход в аккаунт": "Anmelden",
    "Отправить ссылку": "Link senden",
    "Вернуться ко входу": "Zurück zur Anmeldung",
    "Повторите новый пароль": "Neues Passwort wiederholen",
    "Сохранить новый пароль": "Neues Passwort speichern",
    "Отправляем...": "Wird gesendet...",
    "Сохраняем...": "Wird gespeichert...",
    "Забыли пароль?": "Passwort vergessen?",
    "Уже есть аккаунт? Войти": "Du hast bereits ein Konto? Anmelden",
    "Нет аккаунта? Зарегистрироваться": "Noch kein Konto? Registrieren",

    "Для безопасных переводов требуется подключённая серверная операция Supabase.": "Für sichere Übertragungen ist eine serverseitige Supabase-Funktion erforderlich.",
    "Показаны демонстрационные объявления. Реальные расчёты, резервирование юнитов и удержание комиссии пока не подключены.": "Dies sind Demo-Angebote. Echte Zahlungen, Unitsreservierungen und Gebühreneinzug sind noch nicht aktiviert.",
    "Пригласивший получает 1 дополнительный юнит после подтверждённой регистрации реферала. Новый пользователь получает стартовый юнит.": "Der Einladende erhält nach bestätigter Registrierung des geworbenen Nutzers eine zusätzliche UNIT. Der neue Nutzer erhält eine StarterUNIT.",
    "Ссылка скопирована": "Link kopiert",
    "Не удалось скопировать ссылку": "Link konnte nicht kopiert werden",
    "Загрузка данных...": "Daten werden geladen...",
    "Загрузка юнитов...": "Units werden geladen...",
    "Юниты пока не удалось загрузить.": "Units konnten noch nicht geladen werden.",
    "Ошибка загрузки:": "Ladefehler:",
    "Сумма не указана": "Betrag nicht angegeben",
    "Показано записей:": "Angezeigte Einträge:",
    "юнитов доступно": "Units verfügbar",
    "за юнит": "pro UNIT",
    "100¢ЕНТОВ · МАЛЕНЬКИЕ СУММЫ": "VORTEX · SAMMLER-COMMUNITY",
    "Email получателя": "E-Mail des Empfängers",
    "Передать можно только свободные юниты. Юниты, выставленные на маркетплейс, заблокированы для перевода до снятия объявления с продажи.": "Nur verfügbare Units können übertragen werden. Auf dem Marktplatz angebotene Units sind bis zum Entfernen des Angebots gesperrt.",
    "Перевести другому пользователю": "An einen anderen Nutzer übertragen",
    "Данные загружаются из Supabase. Балансы рассчитываются по записям финансового журнала; заявки сами по себе не означают поступление или выплату средств.": "Die Daten werden aus Supabase geladen. Guthaben werden anhand der Finanzbuchungen berechnet; Anfragen allein bedeuten keinen Geldeingang und keine Auszahlung.",

    "Имя пользователя (псевдоним)": "Benutzername (Pseudonym)",
    "Например, VORTEX": "Zum Beispiel: VORTEX",
    "Придумайте любое имя. Не указывайте здесь email или настоящее имя, если хотите сохранить приватность.": "Wählen Sie einen beliebigen Namen. Geben Sie hier weder Ihre E-Mail-Adresse noch Ihren echten Namen an, wenn Sie Ihre Privatsphäre schützen möchten.",
    "Сохранить имя пользователя": "Benutzernamen speichern",
    "Email аккаунта (виден только вам):": "Konto-E-Mail (nur für Sie sichtbar):",
    "Push-уведомления": "Push-Benachrichtigungen",
    "Разрешение сохраняется. Сервер отправки будет подключён отдельно.": "Ihre Zustimmung wird gespeichert. Der Versandserver wird später separat eingerichtet.",
    "Получать push-уведомления": "Push-Benachrichtigungen erhalten",
    "Удалить аккаунт": "Konto löschen",
    "Удалить аккаунт навсегда?": "Konto dauerhaft löschen?",
    "Будет удалена ваша учётная запись 100¢ЕНТОВ и связанные с ней данные. Доступ к аккаунту с сайта и установленного приложения прекратится. Это действие нельзя отменить.": "Ihr VORTEX-UNIT-Konto und die damit verbundenen Daten werden gelöscht. Der Zugriff über die Website und die installierte App wird beendet. Dieser Vorgang kann nicht rückgängig gemacht werden.",
    "Если у вас есть юниты, объявления или финансовая история, они также могут быть удалены вместе с аккаунтом.": "Ihre Units, Angebote und Ihr Finanzverlauf können ebenfalls zusammen mit dem Konto gelöscht werden.",
    "Для подтверждения напишите УДАЛИТЬ": "Geben Sie zur Bestätigung LÖSCHEN ein",
    "Отмена": "Abbrechen",
    "Удаляем...": "Wird gelöscht...",
    "Удалить навсегда": "Endgültig löschen",
    "Укажите email получателя": "E-Mail des Empfängers eingeben",
    "Количество юнитов": "Anzahl der Units",
    "Финансовый кабинет": "Finanzübersicht",
    "Баланс по активам": "Guthaben nach Assets",
    "Получать важные сообщения 100¢ЕНТОВ на этом устройстве.": "Wichtige Nachrichten von 100¢ЕНТОВ auf diesem Gerät erhalten.",
    "Укажите email, который использовали при регистрации. Мы отправим на него ссылку для восстановления доступа.": "Geben Sie die bei der Registrierung verwendete E-Mail-Adresse ein. Wir senden Ihnen einen Link zur Wiederherstellung des Zugangs.",
    "Придумайте новый пароль для своего аккаунта.": "Legen Sie ein neues Passwort für Ihr Konto fest.",
    "Скрыть пароль": "Passwort verbergen",
    "Показать пароль": "Passwort anzeigen",
      "Редкие карточки": "Seltene Karten",
    "COLLECTOR ARCHIVE": "SAMMLERARCHIV",
    "Коллекционные номера, ограниченные тиражи и история карточек 100¢ЕНТОВ.": "Sammlernummern, limitierte Auflagen und die Kartenhistorie von 100¢ЕНТОВ.",
    "Резерв основателей": "Gründerreserve",
    "Ограниченные серии": "Limitierte Serien",
    "Галерея": "Galerie",
    "Моя коллекция": "Meine Sammlung",
    "Комплекты": "Sets",
    "История": "Verlauf",
    "Категории редкости": "Seltenheitskategorien",
    "Предварительная структура коллекционного архива": "Vorläufige Struktur des Sammlerarchivs",
    "Легендарные": "Legendär",
    "Элитные номера": "Elite-Nummern",
    "Коллекционные номера": "Sammlernummern",
    "Специальные серии": "Sonderserien",
    "Самые редкие первые номера. В дальнейшем могут быть переданы пользователям.": "Die seltensten ersten Nummern. Sie können später an Nutzer übertragen werden.",
    "Особые карточки с отдельными ограниченными тиражами.": "Besondere Karten mit eigenen limitierten Auflagen.",
    "Редкость определяется установленным тиражом каждого номера.": "Die Seltenheit wird durch die festgelegte Auflage jeder Nummer bestimmt.",
    "Отдельные тематические выпуски с собственными правилами и тиражами.": "Separate Themeneditionen mit eigenen Regeln und Auflagen.",
    "Правило тиража": "Auflagenregel",
    "У каждого номера заранее задаётся максимальное количество экземпляров. После утверждения тираж не увеличивается. Одинаковые номера могут существовать в пределах этого тиража.": "Für jede Nummer wird vorab eine maximale Stückzahl festgelegt. Nach der Freigabe wird die Auflage nicht erhöht. Gleiche Nummern können innerhalb dieser Auflage mehrfach existieren.",
    "Здесь будут отображаться редкие карточки, которыми владеет пользователь. Подключение реестра карточек будет выполнено отдельным этапом.": "Hier werden die seltenen Karten des Nutzers angezeigt. Das Kartenregister wird in einer separaten Phase angebunden.",
    "Здесь появятся собранные наборы, например из трёх заданных номеров. Условия комплектов и возможного выкупа будут опубликованы до запуска.": "Hier erscheinen zusammengestellte Sets, zum Beispiel aus drei festgelegten Nummern. Die Bedingungen für Sets und einen möglichen Rückkauf werden vor dem Start veröffentlicht.",
    "Здесь будет доступна история выпуска и смены владельцев каждой карточки после подключения реестра.": "Nach Anbindung des Registers ist hier die Ausgabe- und Besitzhistorie jeder Karte verfügbar.",
    "Административное управление резервом 001–010, тиражами и передачами будет добавлено в отдельную панель после утверждения правил выпуска.": "Die Verwaltung der Reserve 001–010, der Auflagen und Übertragungen wird nach Festlegung der Ausgaberegeln in einem separaten Adminbereich ergänzt.",
    "Раздел создан как коллекционный каталог. Продажа, аукцион и денежный выкуп здесь пока не активны.": "Dieser Bereich ist ein Sammlerkatalog. Verkäufe, Auktionen und Rückkäufe gegen Geld sind noch nicht aktiv.",
    "Разделы редких карточек": "Bereiche für seltene Karten",

    "Настройки профиля": "Profileinstellungen",
    "Назад": "Zurück",
    "Пользователь": "Benutzer",
    "Фото профиля": "Profilfoto",
    "Загрузите изображение JPG, PNG или WEBP до 5 МБ. Его увидят другие пользователи.": "Laden Sie ein JPG-, PNG- oder WEBP-Bild mit bis zu 5 MB hoch. Andere Nutzer können es sehen.",
    "Загружаем...": "Wird hochgeladen...",
    "Изменить фото": "Foto ändern",
    "Загрузить аватар": "Avatar hochladen",
    "Удалить": "Entfernen",
    "Аватар профиля": "Profilavatar",
    "История операций": "Transaktionsverlauf",
    "Пополнения": "Einzahlungen",
    "Выводы": "Auszahlungen",
    "Обмен VTX": "VTX-Tausch",
    "Пополнение": "Einzahlung",
    "Вывод": "Auszahlung",
    "Пополнений пока нет.": "Noch keine Einzahlungen.",
    "Выводов пока нет.": "Noch keine Auszahlungen.",
    "Обменов пока нет.": "Noch keine Tauschvorgänge.",
    "Статус": "Status",
    "Комиссия": "Gebühr",
    "pending": "Ausstehend",
    "detected": "Erkannt",
    "confirming": "Wird bestätigt",
    "confirmed": "Bestätigt",
    "rejected": "Abgelehnt",
    "expired": "Abgelaufen",
    "under_review": "In Prüfung",
    "approved": "Genehmigt",
    "processing": "In Bearbeitung",
    "completed": "Abgeschlossen",
    "cancelled": "Storniert",
    "quoted": "Kurs berechnet",
    "Запросы на недостающие карточки": "Anfragen für fehlende Karten",
    "Коллекция и редкие серии": "Sammlung und seltene Serien",
    "Пригласить друга и награды": "Freunde einladen und Prämien erhalten",
    "Личные данные и настройки": "Persönliche Daten und Einstellungen",
    "Связаться со службой поддержки": "Support kontaktieren",
    "Управление платформой": "Plattform verwalten",
    "ЦИФРОВАЯ ПЛАТФОРМА": "DIGITALE PLATTFORM",
    "Маленькие суммы.": "Kleine Beträge.",
    "Больше возможностей.": "Mehr Möglichkeiten.",
    "Пространство для тех, кто ценит каждую выплату. Объединяйте небольшие криптовалютные остатки, следите за заявками и развивайтесь вместе с сообществом 100¢ЕНТОВ.": "Ein Ort für alle, die jede Auszahlung schätzen. Fassen Sie kleine Kryptowährungsbeträge zusammen, verfolgen Sie Anfragen und entwickeln Sie sich gemeinsam mit der VORTEX-UNIT-Community weiter.",
    "Перейти к микрообмену": "Zum Mikrotausch",
    "Мой кабинет": "Mein Konto",
    "Связаться с нами": "Kontakt",
    "Прозрачные условия и понятная история операций": "Transparente Bedingungen und eine übersichtliche Transaktionshistorie",
    "MICRO EXCHANGE": "MIKROTAUSCH",
    "PLATFORM FIRST": "PLATTFORM ZUERST",
    "ПЛАТФОРМА 100¢ЕНТОВ": "DIE VORTEX-UNIT-PLATTFORM",
    "Всё важное — в одном месте": "Alles Wichtige an einem Ort",
    "Удобные инструменты, личный кабинет и поддержка — без лишнего шума и сложных интерфейсов.": "Praktische Tools, ein persönlicher Kontobereich und Support — ohne unnötige Ablenkung oder komplizierte Oberflächen.",
    "Микрообмен": "Mikrotausch",
    "Направление для небольших сумм. Условия и доступность операций будут зависеть от подключения платёжного партнёра.": "Ein Angebot für kleine Beträge. Bedingungen und Verfügbarkeit hängen von der Anbindung eines Zahlungspartners ab.",
    "Подробнее": "Mehr erfahren",
    "Сообщество": "Community",
    "Приглашайте знакомых, знакомьтесь с участниками и следите за развитием платформы.": "Laden Sie Freunde ein, lernen Sie andere Mitglieder kennen und verfolgen Sie die Entwicklung der Plattform.",
    "К сообществу": "Zur Community",
    "Личный кабинет": "Persönlicher Bereich",
    "Ваш профиль, настройки и доступная история активности в одном удобном разделе.": "Ihr Profil, Ihre Einstellungen und Ihr verfügbarer Aktivitätsverlauf an einem übersichtlichen Ort.",
    "Открыть кабинет": "Konto öffnen",
    "100¢ЕНТОВ · ВАЖНОЕ": "100¢ЕНТОВ · WICHTIG",
    "Строим платформу, которой можно доверять": "Wir bauen eine Plattform, der Sie vertrauen können",
    "Перед отправкой средств всегда проверяйте доступность направления, курс, комиссию и реквизиты. Реальные выплаты появятся после подключения проверенного платёжного партнёра.": "Prüfen Sie vor jeder Überweisung die Verfügbarkeit, den Wechselkurs, die Gebühren und die Zahlungsdaten. Echte Auszahlungen werden nach der Anbindung eines geprüften Zahlungspartners verfügbar sein.",
    "Поддержка": "Support",

    "COMMUNITY": "GEMEINSCHAFT",
    "PERSONAL SPACE": "PERSÖNLICHER BEREICH",

    "Участник VORTEX": "VORTEX-Mitglied",
    "Аккаунт активен": "Konto aktiv",
    "Настройки профиля": "Profileinstellungen",
    "Обновляем...": "Wird aktualisiert...",
    "Обновить данные": "Daten aktualisieren",
    "Микрообмен": "Mikrotausch",
    "Записей в финансовом журнале": "Einträge im Finanzjournal",
    "Операции аккаунта": "Kontotransaktionen",
    "Реферальные приглашения": "Empfehlungseinladungen",
    "Приглашённые участники": "Eingeladene Mitglieder",
    "Заявки на пополнение": "Einzahlungsanfragen",
    "История запросов": "Anfrageverlauf",
    "Заявки на вывод и обмен": "Auszahlungs- und Tauschanfragen",
    "ACTIVITY": "AKTIVITÄT",
    "История операций": "Transaktionsverlauf",
    "Журнал": "Journal",
    "Обмены": "Tauschvorgänge",
    "Загружаем историю операций...": "Transaktionsverlauf wird geladen...",
    "Финансовых операций пока нет.": "Noch keine Finanztransaktionen.",
    "Заявок на пополнение пока нет.": "Noch keine Einzahlungsanfragen.",
    "Заявок на вывод пока нет.": "Noch keine Auszahlungsanfragen.",
    "Заявок на обмен пока нет.": "Noch keine Tauschanfragen.",
    "Дата не указана": "Datum nicht angegeben",
    "Сеть не указана": "Netzwerk nicht angegeben",
    "Операция": "Transaktion",
    "ACCOUNT SETTINGS": "KONTOEINSTELLUNGEN",
    "Фото профиля": "Profilbild",
    "JPG, PNG или WEBP. Максимальный размер — 5 МБ.": "JPG, PNG oder WEBP. Maximale Größe: 5 MB.",
    "Загружаем...": "Wird hochgeladen...",
    "Изменить фото": "Foto ändern",
    "Загрузить аватар": "Avatar hochladen",
    "Имя пользователя": "Benutzername",
    "Введите имя пользователя": "Benutzernamen eingeben",
    "От 2 до 24 символов. Это имя будут видеть другие участники.": "2 bis 24 Zeichen. Andere Mitglieder sehen diesen Namen.",
    "Сохраняем...": "Wird gespeichert...",
    "Сохранить имя пользователя": "Benutzernamen speichern",
    "Push-уведомления": "Push-Benachrichtigungen",
    "Разрешите уведомления, чтобы получать важные сообщения.": "Erlauben Sie Benachrichtigungen, um wichtige Nachrichten zu erhalten.",
    "Согласие и разрешение браузера сохраняются. Сервер доставки уведомлений ещё не подключён.": "Ihre Zustimmung und die Browserberechtigung werden gespeichert. Der Benachrichtigungsserver ist noch nicht angebunden.",
    "Включить push-уведомления": "Push-Benachrichtigungen aktivieren",
    "ACCOUNT": "KONTO",
    "Данные аккаунта": "Kontodaten",
    "Не указано": "Nicht angegeben",
    "Электронная почта": "E-Mail-Adresse",
    "Дата регистрации": "Registrierungsdatum",
    "Доступ к аккаунту защищён авторизацией 100¢ЕНТОВ. Никому не сообщайте пароль и коды подтверждения.": "Ihr Konto ist durch die VORTEX-UNIT-Authentifizierung geschützt. Geben Sie Ihr Passwort und Ihre Bestätigungscodes niemals weiter.",
    "Выйти из аккаунта": "Abmelden",
    "Удалить аккаунт навсегда?": "Konto dauerhaft löschen?",
    "Будет удалена ваша учётная запись 100¢ЕНТОВ и связанные с ней данные. Это действие нельзя отменить.": "Ihr VORTEX-UNIT-Konto und die zugehörigen Daten werden gelöscht. Dieser Vorgang kann nicht rückgängig gemacht werden.",
    "Для подтверждения введите слово УДАЛИТЬ": "Geben Sie zur Bestätigung LÖSCHEN ein",
    "УДАЛИТЬ": "LÖSCHEN",
    "Удаляем...": "Wird gelöscht...",
    "Удалить навсегда": "Endgültig löschen",
    "Отмена": "Abbrechen",
    "Готово": "Fertig",
    "Информация отображается из записей вашего аккаунта. Разделы реальных выплат и микрообмена станут доступны после подключения платёжного партнёра.": "Die Informationen stammen aus den Einträgen Ihres Kontos. Echte Auszahlungen und der Mikrotausch werden nach Anbindung eines Zahlungspartners verfügbar.",
    "ЛИЧНЫЙ КАБИНЕТ": "PERSÖNLICHER BEREICH",
    "Небольшие суммы.": "Kleine Beträge.",
    "Большие возможности.": "Große Möglichkeiten.",
    "Платформа для небольших сумм, понятных условий и удобного управления аккаунтом.": "Eine Plattform für kleine Beträge, klare Bedingungen und eine einfache Kontoverwaltung.",
    "Начать сейчас": "Jetzt starten",
    "Уже есть аккаунт": "Ich habe bereits ein Konto",
    "Прозрачные условия. Контроль над аккаунтом. Поддержка.": "Klare Bedingungen. Kontokontrolle. Unterstützung.",
    "Всё необходимое — в одном пространстве": "Alles Wichtige an einem Ort",
    "Понятные инструменты и личный кабинет — без лишней сложности.": "Übersichtliche Werkzeuge und persönlicher Bereich – ohne unnötige Komplexität.",
    "Прозрачность": "Transparenz",
    "Следите за статусами заявок и историей действий в личном кабинете.": "Verfolgen Sie Anfragestatus und Aktivitätsverlauf in Ihrem persönlichen Bereich.",
    "Изучайте возможности платформы и следите за обновлениями.": "Entdecken Sie die Plattformfunktionen und bleiben Sie auf dem Laufenden.",
    "Ваш следующий шаг начинается здесь": "Ihr nächster Schritt beginnt hier",
    "Создайте аккаунт и познакомьтесь с возможностями платформы.": "Erstellen Sie ein Konto und entdecken Sie die Plattform.",
    "DIGITAL PLATFORM": "DIGITALE PLATTFORM",
    "MOVE SMALL. THINK BIG.": "KLEIN ANFANGEN. GROSS DENKEN.",
    "MICRO EXCHANGE": "MIKROTAUSCH",
    "PLATFORM FIRST": "PLATTFORM ZUERST",
    "100¢ЕНТОВ · PLATFORM": "100¢ЕНТОВ · PLATTFORM",
    "Обновления платформы": "Plattform-Updates",
    "Обновления платформы": "Plattform-Updates",
    "Открыть обновления": "Plattform-Updates öffnen",
    "Информация о 100¢ЕНТОВ": "Informationen zu 100¢ЕНТОВ",
    "Новости и полезная информация о платформе 100¢ЕНТОВ в одном месте.": "Neuigkeiten und nützliche Informationen zur VORTEX-UNIT-Plattform an einem Ort.",
    "Обновления платформы — сердце сообщества": "Der Plattform-Updates ist das Herz der Gemeinschaft",
    "Обмен от $1": "Tausch ab $1",
    "Минимальная сумма обмена — эквивалент 1 доллара США.": "Mindesttauschbetrag: Gegenwert von 1 US-Dollar.",
    "Объявления": "Anzeigen",
    "Продам и Куплю": "Verkaufen und Kaufen",
    "Размещайте объявления о покупке и продаже криптовалюты от $1.": "Geben Sie Kauf- und Verkaufsanzeigen für Kryptowährungen ab 1 $ auf.",
    "Открыть объявления": "Anzeigen öffnen",
    "Личный кабинет": "Persönlicher Bereich",
    "Управляйте профилем и своими объявлениями.": "Verwalten Sie Ihr Profil und Ihre Anzeigen."
  },
  "fr": {
    "Продам": "Vendre",
    "Куплю": "Acheter",
    "Скачать приложение": "Installer l’application",
    "Маленькие суммы.": "Petits montants.",
    "Понятный обмен.": "Échanges simples.",
    "Доска объявлений для покупки и продажи криптовалюты. Размещайте предложения от эквивалента $1 — без лишних разделов и сложных условий.": "Une plateforme d’annonces pour acheter et vendre des cryptomonnaies dès l’équivalent de 1 $ — simplement et sans rubriques inutiles.",
    "Создать аккаунт": "Créer un compte",
    "Войти": "Se connecter",
    "Объявления модерируются. Поддержка — внутри платформы.": "Les annonces sont modérées. L’assistance est disponible sur la plateforme.",
    "ОБМЕН ОТ $1": "ÉCHANGE DÈS 1 $",
    "ПРОДАМ · КУПЛЮ": "VENDRE · ACHETER",
    "ПОДДЕРЖКА КОМАНДЫ": "ASSISTANCE DE L’ÉQUIPE",
    "КАК ЭТО РАБОТАЕТ": "COMMENT ÇA MARCHE",
    "Всё просто — три шага": "C’est simple — trois étapes",
    "Только необходимые функции для небольших криптовалютных сумм.": "L’essentiel pour les petits montants en cryptomonnaies.",
    "1. Создайте аккаунт": "1. Créez un compte",
    "Зарегистрируйтесь, чтобы размещать объявления и управлять ими.": "Inscrivez-vous pour publier et gérer vos annonces.",
    "2. Выберите направление": "2. Choisissez une option",
    "Опубликуйте объявление «Продам» или «Куплю», укажите валюту, сеть и сумму.": "Publiez une annonce de vente ou d’achat et indiquez la devise, le réseau et le montant.",
    "3. Получите поддержку": "3. Contactez l’assistance",
    "Объявления проходят модерацию. Для вопросов и жалоб есть внутренняя служба поддержки. Прямого общения между пользователями нет.": "Les annonces sont modérées. Pour toute question ou réclamation, utilisez l’assistance intégrée. Les utilisateurs ne communiquent pas directement entre eux.",
    "МИНИМУМ ЛИШНЕГО": "RIEN DE SUPERFLU",
    "Начните с небольшого обмена": "Commencez par un petit échange",
    "Минимальная сумма объявления — эквивалент 1 доллара США. Платформа не хранит и не переводит криптовалюту.": "Le montant minimum d’une annonce correspond à 1 dollar américain. La plateforme ne conserve ni ne transfère de cryptomonnaies.",
    "Зарегистрироваться": "S’inscrire",
    "100¢ЕНТОВ не хранит и не переводит криптовалюту. Не отправляйте seed-фразы и приватные ключи.": "100¢ЕНТОВ ne conserve ni ne transfère de cryptomonnaies. Ne partagez jamais vos phrases de récupération ni vos clés privées.",
    "Назад к объявлениям": "Retour aux annonces",
    "Активное объявление": "Annonce active",
    "Предложение 100¢ЕНТОВ": "Offre 100¢ЕНТОВ",
    "Подробная информация об объявлении": "Détails de l’annonce",
    "Продавец": "Vendeur",
    "Количество юнитов": "Nombre d’unités",
    "Цена за один юнит": "Prix par unité",
    "Стоимость всего предложения": "Prix total de l’offre",
    "Дата размещения": "Date de publication",
    "Номера юнитов": "Numéros des unités",
    "Будут показаны после синхронизации реестра": "Affichés après la synchronisation du registre",
    "Объявление размещено пользователем": "Publié par",
    "Покупка и расчёты станут доступны после подключения безопасного механизма сделки.": "Les achats et paiements seront disponibles après la mise en place du système de transaction sécurisé.",
    "Подробнее": "Détails",
    "Страницы объявлений": "Pages d’annonces",
    "Страница": "Page",
    "из": "sur",
    "Далее": "Suivant",
    "Удалить объявление": "Supprimer l’annonce",
    "Удалить это объявление? Юниты вернутся в вашу коллекцию.": "Supprimer cette annonce ? Les unités seront rendues à votre collection.",
    "Объявление удалено. Юниты возвращены в вашу коллекцию.": "Annonce supprimée. Les unités ont été rendues à votre collection.",
    "Не удалось удалить объявление: ": "Impossible de supprimer l’annonce : ",
    "Обзор": "Vue d’ensemble",
    "Юниты": "Units",
    "Маркетплейс": "Marché",
    "Ищу карточку": "Je cherche une carte",
    "Размещайте запросы на карточки, которых не хватает в вашей коллекции. Изучайте доступные объявления и информацию о предложениях.": "Publiez des demandes pour les cartes manquantes à votre collection. Consultez les annonces disponibles et les détails des offres.",
    "Создайте объявление": "Créer une demande",
    "Укажите номер карточки, количество и желаемую цену.": "Indiquez le numéro, la quantité et le prix souhaité.",
    "Изучите предложение": "Consulter l’offre",
    "Проверьте информацию и условия объявления.": "Vérifiez les informations et les conditions de l’annonce.",
    "Завершите сделку на маркетплейсе": "Finaliser sur la marketplace",
    "Продавец размещает карточку на маркетплейсе. Оплата и передача проходят только там.": "Le vendeur publie la carte sur la marketplace. Le paiement et le transfert se font uniquement là.",
    "Раздел готовится к запуску": "Bientôt disponible",
    "Раздел запросов и объявления о карточках готовятся к запуску.": "La section des demandes et des annonces de cartes est en préparation.",
    "Функция пока не активна": "Fonction non active",
    "Покупка и продажа карточек будут доступны после запуска маркетплейса 100¢ЕНТОВ.": "L’achat et la vente de cartes seront disponibles après le lancement de la marketplace 100¢ЕНТОВ.",
    "Рефералы": "Parrainages",
    "Профиль": "Profil",
    "Поддержка": "Assistance",
    "100¢ЕНТОВ · МАЛЕНЬКИЕ СУММЫ": "VORTEX · COMMUNAUTÉ DE COLLECTIONNEURS",
    "Администрирование": "Administration",
    "МЕНЮ": "MENU",
    "Установить": "Installer",
    "Скачать приложение 100¢ЕНТОВ": "Télécharger l’application 100¢ЕНТОВ",
    "Установите приложение на устройство": "Installez l’application sur votre appareil",
    "Откройте меню браузера и выберите «Добавить на главный экран» или «Установить приложение».": "Ouvrez le menu du navigateur et choisissez « Ajouter à l’écran d’accueil » ou « Installer l’application ».",
    "Приложение уже установлено": "L’application est déjà installée",
    "Приложение установлено": "Application installée",
    "Установка приложения запущена": "Installation de l’application lancée",
    "100¢ЕНТОВ · МАЛЕНЬКИЕ СУММЫ": "VORTEX · COMMUNAUTÉ DE COLLECTIONNEURS",
    "Вход или регистрация": "Connexion ou inscription",
    "Панель администратора": "Panneau administrateur",
    "Статистика посещаемости": "Statistiques de fréquentation",
    "Языки сайта": "Langues du site",
    "Администратор": "Administrateur",
    "Закрыть": "Fermer",
    "Одна единица.": "Une unité.",
    "Своя ценность.": "Sa propre valeur.",
    "Управляй юнитами, приглашай друзей и торгуй на P2P-маркетплейсе 100¢ЕНТОВ.": "Gérez vos units, invitez vos amis et échangez sur la place de marché P2P VORTEX.",
    "Открыть маркетплейс": "Ouvrir la marketplace",
    "МОИ ЮНИТЫ": "MES UNITÉS",
    "РЕФЕРАЛЫ": "PARRAINAGES",
    "БЫСТРЫЕ ДЕЙСТВИЯ": "ACTIONS RAPIDES",
    "Мои юниты": "Mes units",
    "Баланс и переводы": "Solde et transferts",
    "P2P-рынок": "Marché P2P",
    "Покупка и продажа": "Acheter et vendre",
    "Пригласить друга": "Inviter un ami",
    "Получить юнит": "Obtenir une UNIT",
    "ДОСТУПНЫЙ БАЛАНС": "SOLDE DISPONIBLE",
    "Передать юниты": "Transférer des units",
    "В демонстрационном режиме переводы не выполняются.": "Les transferts sont désactivés en mode démo.",
    "Email или ID получателя": "E-mail ou identifiant du destinataire",
    "Количество юнитов": "Nombre de units",
    "Передать": "Transférer",
    "P2P маркетплейс": "Marketplace P2P",
    "Пользователи устанавливают собственные цены.": "Les utilisateurs fixent leurs propres prix.",
    "Создать объявление": "Créer une annonce",
    "Количество": "Quantité",
    "Цена за юнит": "Prix par UNIT",
    "Выставить": "Mettre en vente",
    "АКТИВНЫЕ ОБЪЯВЛЕНИЯ": "ANNONCES ACTIVES",
    "юнитов доступно": "units disponibles",
    "за юнит": "par UNIT",
    "Купить": "Acheter",
    "Расти вместе с VORTEX": "Grandissez avec VORTEX",
    "ПРИГЛАШЕНО": "INVITÉS",
    "НАГРАДА": "RÉCOMPENSE",
    "Аккаунт": "Compte",
    "Выйти": "Se déconnecter",
    "Пароль": "Mot de passe",
    "Подождите...": "Veuillez patienter...",
    "Войти": "Se connecter",
    "Создать аккаунт": "Créer un compte",
    "Финансовый кабинет": "Espace financier",
    "Баланс по активам": "Soldes par actif",
    "Последние финансовые операции": "Dernières opérations financières",
    "Финансовых операций пока нет.": "Aucune opération financière pour le moment.",
    "Заявки на пополнение": "Demandes de dépôt",
    "Заявки на вывод": "Demandes de retrait",
    "Заявки на обмен в VTX": "Demandes de conversion en VTX",
    "Заявок нет.": "Aucune demande.",
    "Обновить финансовые данные": "Actualiser les données financières",
    "Ваши юниты, зарегистрированные в реестре 100¢ЕНТОВ.": "Vos units enregistrées dans le registre VORTEX.",
    "карточек": "units",
    "Пока нет юнитов": "Aucune UNIT pour le moment",
    "Когда юниты будут выпущены и закреплены за вашим аккаунтом, они появятся здесь.": "Les units émises et associées à votre compte apparaîtront ici.",
    "Обновить юниты": "Actualiser les units",
    "На продаже": "En vente",
    "Зарезервирована": "Réservée",
    "Продана": "Vendue",
    "Владелец": "Possédée",
    "Проверка прав доступа...": "Vérification des autorisations...",
    "Войдите в аккаунт": "Veuillez vous connecter",
    "Доступ закрыт. У вас нет прав администратора.": "Accès refusé. Vous ne disposez pas des droits administrateur.",
    "Права администратора подтверждены. Ниже отображаются данные из базы Supabase.": "Droits administrateur confirmés. Les données Supabase sont affichées ci-dessous.",
    "Обновление...": "Actualisation...",
    "Обновить данные": "Actualiser les données",
    "ВСЕ ПОСЕЩЕНИЯ": "TOUTES LES VISITES",
    "СЕГОДНЯ": "AUJOURD’HUI",
    "ЗА 7 ДНЕЙ": "7 DERNIERS JOURS",
    "УНИКАЛЬНЫЕ СЕССИИ · 7 ДНЕЙ": "SESSIONS UNIQUES · 7 JOURS",
    "Обновить статистику": "Actualiser les statistiques",
    "Считаются посещения страниц и анонимные сессии. IP-адреса и личные данные посетителей не сохраняются.": "Les visites de pages et les sessions anonymes sont comptabilisées. Les adresses IP et données personnelles ne sont pas enregistrées.",
    "Доступные языки интерфейса. Посетитель может выбрать язык в верхней панели; выбор сохраняется на его устройстве.": "Langues disponibles. Le visiteur peut choisir une langue dans la barre supérieure ; son choix est mémorisé sur son appareil.",
    "Записей пока нет.": "Aucun enregistrement pour le moment.",
    "Загружаем таблицы базы данных...": "Chargement des tables de la base de données...",
    "Зарегистрироваться": "S’inscrire",
    "100¢ЕНТОВ — платформа уникальных цифровых юнитов и NFT. Создай аккаунт, управляй своими юнитами и открывай новые возможности.": "100¢ЕНТОВ est une plateforme de units numériques. Créez un compte, gérez vos units et découvrez les possibilités de la plateforme.",
    "У меня уже есть аккаунт": "J’ai déjà un compte",
    "Юниты и NFT": "Units numériques",
    "Создавай коллекции и управляй уникальными цифровыми юнитами.": "Espace personnel et gestion des units après connexion.",
    "P2P-маркетплейс": "Marché P2P",
    "Просмотр предложений и торговые функции для пользователей.": "Consultez les offres et utilisez les fonctions de trading.",
    "Сообщество": "Communauté",
    "Приглашайте друзей и развивайтесь вместе с VORTEX.": "Invitez vos amis et évoluez avec VORTEX.",
    "Регистрация 100¢ЕНТОВ": "Inscription à 100¢ЕНТОВ",
    "Восстановление пароля": "Récupération du mot de passe",
    "Новый пароль": "Nouveau mot de passe",
    "Вход в аккаунт": "Connexion au compte",
    "Отправить ссылку": "Envoyer le lien",
    "Вернуться ко входу": "Retour à la connexion",
    "Повторите новый пароль": "Confirmez le nouveau mot de passe",
    "Сохранить новый пароль": "Enregistrer le nouveau mot de passe",
    "Отправляем...": "Envoi en cours...",
    "Сохраняем...": "Enregistrement...",
    "Забыли пароль?": "Mot de passe oublié ?",
    "Уже есть аккаунт? Войти": "Vous avez déjà un compte ? Se connecter",
    "Нет аккаунта? Зарегистрироваться": "Pas de compte ? S’inscrire",
    "Email получателя": "E-mail du destinataire",
    "Передать можно только свободные юниты. Юниты, выставленные на маркетплейс, заблокированы для перевода до снятия объявления с продажи.": "Seules les unités disponibles peuvent être transférées. Les unités mises en vente sont bloquées jusqu'au retrait de l'annonce.",
    "Перевести другому пользователю": "Transférer à un autre utilisateur",
    "Данные загружаются из Supabase. Балансы рассчитываются по записям финансового журнала; заявки сами по себе не означают поступление или выплату средств.": "Les données sont chargées depuis Supabase. Les soldes sont calculés à partir du journal financier ; les demandes ne signifient pas à elles seules qu'un dépôt ou un paiement a eu lieu.",
    "Push-уведомления": "Notifications push",
    "Выполняется...": "Transfert en cours…",
    "Получать важные сообщения 100¢ЕНТОВ на этом устройстве.": "Recevoir les messages importants de 100¢ЕНТОВ sur cet appareil.",
    "Разрешение сохраняется. Сервер отправки будет подключён отдельно.": "Votre autorisation est enregistrée. Le serveur d’envoi sera connecté séparément.",
    "Получать push-уведомления": "Recevoir les notifications push",
    "Перевести юниты другому пользователю": "Transférer des units à un autre utilisateur",
    "Укажите email получателя и количество свободных юнитов. Юниты, выставленные на маркетплейс, передать нельзя.": "Indiquez l’adresse e-mail du destinataire et le nombre d’unités disponibles. Les units mises en vente sur la marketplace ne peuvent pas être transférées.",
    "Имя пользователя (псевдоним)": "Nom d’utilisateur (pseudonyme)",
    "Например, VORTEX": "Par exemple : VORTEX",
    "Придумайте любое имя. Не указывайте здесь email или настоящее имя, если хотите сохранить приватность.": "Choisissez le nom de votre choix. N’indiquez pas votre adresse e-mail ni votre vrai nom ici si vous souhaitez préserver votre vie privée.",
    "Сохранить имя пользователя": "Enregistrer le nom d’utilisateur",
    "Email аккаунта (виден только вам):": "E-mail du compte (visible uniquement par vous) :",
    "Удалить аккаунт": "Supprimer le compte",
    "Удалить аккаунт навсегда?": "Supprimer définitivement le compte ?",
    "Будет удалена ваша учётная запись 100¢ЕНТОВ и связанные с ней данные. Доступ к аккаунту с сайта и установленного приложения прекратится. Это действие нельзя отменить.": "Votre compte 100¢ЕНТОВ et les données associées seront supprimés. Vous ne pourrez plus accéder au compte depuis le site ni depuis l’application installée. Cette action est irréversible.",
    "Если у вас есть юниты, объявления или финансовая история, они также могут быть удалены вместе с аккаунтом.": "Vos Units, annonces et historique financier peuvent également être supprimés avec le compte.",
    "Для подтверждения напишите УДАЛИТЬ": "Pour confirmer, saisissez SUPPRIMER",
    "Отмена": "Annuler",
    "Удаляем...": "Suppression en cours…",
    "Удалить навсегда": "Supprimer définitivement",
    "Укажите email, который использовали при регистрации. Мы отправим на него ссылку для восстановления доступа.": "Saisissez l’adresse e-mail utilisée lors de l’inscription. Nous vous enverrons un lien pour récupérer l’accès.",
    "Придумайте новый пароль для своего аккаунта.": "Choisissez un nouveau mot de passe pour votre compte.",
    "Скрыть пароль": "Masquer le mot de passe",
    "Показать пароль": "Afficher le mot de passe",
    "Загрузка данных...": "Chargement des données…",
    "Ошибка загрузки:": "Erreur de chargement :",
    "Загрузка юнитов...": "Chargement des Units…",
    "Юниты пока не удалось загрузить.": "Impossible de charger les Units pour le moment.",
      "Редкие карточки": "Cartes rares",
    "COLLECTOR ARCHIVE": "ARCHIVES DES COLLECTIONNEURS",
    "Коллекционные номера, ограниченные тиражи и история карточек 100¢ЕНТОВ.": "Numéros de collection, éditions limitées et historique des cartes 100¢ЕНТОВ.",
    "Резерв основателей": "Réserve des fondateurs",
    "Ограниченные серии": "Séries limitées",
    "Галерея": "Galerie",
    "Моя коллекция": "Ma collection",
    "Комплекты": "Ensembles",
    "История": "Historique",
    "Категории редкости": "Catégories de rareté",
    "Предварительная структура коллекционного архива": "Structure préliminaire des archives de collection",
    "Легендарные": "Légendaires",
    "Элитные номера": "Numéros élite",
    "Коллекционные номера": "Numéros de collection",
    "Специальные серии": "Séries spéciales",
    "Самые редкие первые номера. В дальнейшем могут быть переданы пользователям.": "Les tout premiers numéros, les plus rares. Ils pourront être transférés aux utilisateurs ultérieurement.",
    "Особые карточки с отдельными ограниченными тиражами.": "Cartes spéciales avec leurs propres éditions limitées.",
    "Редкость определяется установленным тиражом каждого номера.": "La rareté est déterminée par le tirage fixé pour chaque numéro.",
    "Отдельные тематические выпуски с собственными правилами и тиражами.": "Des éditions thématiques distinctes avec leurs propres règles et tirages.",
    "Правило тиража": "Règle de tirage",
    "У каждого номера заранее задаётся максимальное количество экземпляров. После утверждения тираж не увеличивается. Одинаковые номера могут существовать в пределах этого тиража.": "Un nombre maximal d’exemplaires est fixé à l’avance pour chaque numéro. Une fois approuvé, le tirage ne peut plus être augmenté. Des numéros identiques peuvent exister dans la limite de ce tirage.",
    "Здесь будут отображаться редкие карточки, которыми владеет пользователь. Подключение реестра карточек будет выполнено отдельным этапом.": "Les cartes rares détenues par l’utilisateur apparaîtront ici. Le registre des cartes sera connecté lors d’une étape distincte.",
    "Здесь появятся собранные наборы, например из трёх заданных номеров. Условия комплектов и возможного выкупа будут опубликованы до запуска.": "Les ensembles constitués, par exemple de trois numéros définis, apparaîtront ici. Les conditions des ensembles et d’un éventuel rachat seront publiées avant le lancement.",
    "Здесь будет доступна история выпуска и смены владельцев каждой карточки после подключения реестра.": "L’historique d’émission et des changements de propriétaire de chaque carte sera disponible après la connexion du registre.",
    "Административное управление резервом 001–010, тиражами и передачами будет добавлено в отдельную панель после утверждения правил выпуска.": "La gestion administrative de la réserve 001–010, des tirages et des transferts sera ajoutée à un panneau distinct après validation des règles d’émission.",
    "Раздел создан как коллекционный каталог. Продажа, аукцион и денежный выкуп здесь пока не активны.": "Cette section est un catalogue de collection. Les ventes, enchères et rachats en argent ne sont pas encore actifs.",
    "Разделы редких карточек": "Sections des cartes rares",

    "Настройки профиля": "Paramètres du profil",
    "Назад": "Retour",
    "Пользователь": "Utilisateur",
    "Фото профиля": "Photo de profil",
    "Загрузите изображение JPG, PNG или WEBP до 5 МБ. Его увидят другие пользователи.": "Téléversez une image JPG, PNG ou WEBP de 5 Mo maximum. Les autres utilisateurs pourront la voir.",
    "Загружаем...": "Téléversement...",
    "Изменить фото": "Modifier la photo",
    "Загрузить аватар": "Téléverser un avatar",
    "Удалить": "Supprimer",
    "Аватар профиля": "Avatar du profil",
    "История операций": "Historique des opérations",
    "Пополнения": "Dépôts",
    "Выводы": "Retraits",
    "Обмен VTX": "Échange VTX",
    "Пополнение": "Dépôt",
    "Вывод": "Retrait",
    "Пополнений пока нет.": "Aucun dépôt pour le moment.",
    "Выводов пока нет.": "Aucun retrait pour le moment.",
    "Обменов пока нет.": "Aucun échange pour le moment.",
    "Статус": "Statut",
    "Комиссия": "Frais",
    "pending": "En attente",
    "detected": "Détecté",
    "confirming": "Confirmation en cours",
    "confirmed": "Confirmé",
    "rejected": "Refusé",
    "expired": "Expiré",
    "under_review": "En vérification",
    "approved": "Approuvé",
    "processing": "En cours",
    "completed": "Terminé",
    "cancelled": "Annulé",
    "quoted": "Cours calculé",
    "Запросы на недостающие карточки": "Demandes de cartes manquantes",
    "Коллекция и редкие серии": "Collection et séries rares",
    "Пригласить друга и награды": "Inviter des amis et gagner des récompenses",
    "Личные данные и настройки": "Données personnelles et paramètres",
    "Связаться со службой поддержки": "Contacter le support",
    "Управление платформой": "Gestion de la plateforme",
    "ЦИФРОВАЯ ПЛАТФОРМА": "PLATEFORME NUMÉRIQUE",
    "Маленькие суммы.": "Petits montants.",
    "Больше возможностей.": "Plus de possibilités.",
    "Пространство для тех, кто ценит каждую выплату. Объединяйте небольшие криптовалютные остатки, следите за заявками и развивайтесь вместе с сообществом 100¢ЕНТОВ.": "Un espace pour celles et ceux qui accordent de l’importance à chaque versement. Regroupez de petits soldes en cryptomonnaie, suivez vos demandes et évoluez avec la communauté 100¢ЕНТОВ.",
    "Перейти к микрообмену": "Accéder au micro-échange",
    "Мой кабинет": "Mon espace",
    "Связаться с нами": "Nous contacter",
    "Прозрачные условия и понятная история операций": "Des conditions transparentes et un historique clair des opérations",
    "MICRO EXCHANGE": "MICRO-ÉCHANGE",
    "PLATFORM FIRST": "LA COMMUNAUTÉ AVANT TOUT",
    "ПЛАТФОРМА 100¢ЕНТОВ": "LA PLATEFORME 100¢ЕНТОВ",
    "Всё важное — в одном месте": "Tout l’essentiel au même endroit",
    "Удобные инструменты, личный кабинет и поддержка — без лишнего шума и сложных интерфейсов.": "Des outils pratiques, un espace personnel et une assistance — sans encombrement ni interfaces compliquées.",
    "Микрообмен": "Micro-échange",
    "Направление для небольших сумм. Условия и доступность операций будут зависеть от подключения платёжного партнёра.": "Un service destiné aux petits montants. Les conditions et la disponibilité dépendront de l’intégration d’un partenaire de paiement.",
    "Подробнее": "En savoir plus",
    "Сообщество": "Communauté",
    "Приглашайте знакомых, знакомьтесь с участниками и следите за развитием платформы.": "Invitez vos proches, rencontrez les membres et suivez l’évolution de la plateforme.",
    "К сообществу": "Voir la communauté",
    "Личный кабинет": "Espace personnel",
    "Ваш профиль, настройки и доступная история активности в одном удобном разделе.": "Votre profil, vos paramètres et votre historique d’activité disponible dans un espace pratique.",
    "Открыть кабинет": "Ouvrir mon espace",
    "100¢ЕНТОВ · ВАЖНОЕ": "100¢ЕНТОВ · À RETENIR",
    "Строим платформу, которой можно доверять": "Construisons une plateforme digne de confiance",
    "Перед отправкой средств всегда проверяйте доступность направления, курс, комиссию и реквизиты. Реальные выплаты появятся после подключения проверенного платёжного партнёра.": "Avant tout envoi de fonds, vérifiez la disponibilité du service, le taux, les frais et les coordonnées de paiement. Les versements réels seront disponibles après l’intégration d’un partenaire de paiement vérifié.",
    "Поддержка": "Assistance",

    "COMMUNITY": "COMMUNAUTÉ",
    "PERSONAL SPACE": "ESPACE PERSONNEL",

    "Участник VORTEX": "Membre VORTEX",
    "Аккаунт активен": "Compte actif",
    "Настройки профиля": "Paramètres du profil",
    "Обновляем...": "Actualisation...",
    "Обновить данные": "Actualiser les données",
    "Микрообмен": "Micro-échange",
    "Записей в финансовом журнале": "Écritures du journal financier",
    "Операции аккаунта": "Opérations du compte",
    "Реферальные приглашения": "Invitations par parrainage",
    "Приглашённые участники": "Membres invités",
    "Заявки на пополнение": "Demandes de dépôt",
    "История запросов": "Historique des demandes",
    "Заявки на вывод и обмен": "Demandes de retrait et d’échange",
    "ACTIVITY": "ACTIVITÉ",
    "История операций": "Historique des opérations",
    "Журнал": "Journal",
    "Обмены": "Échanges",
    "Загружаем историю операций...": "Chargement de l’historique des opérations...",
    "Финансовых операций пока нет.": "Aucune opération financière pour le moment.",
    "Заявок на пополнение пока нет.": "Aucune demande de dépôt pour le moment.",
    "Заявок на вывод пока нет.": "Aucune demande de retrait pour le moment.",
    "Заявок на обмен пока нет.": "Aucune demande d’échange pour le moment.",
    "Дата не указана": "Date non indiquée",
    "Сеть не указана": "Réseau non indiqué",
    "Операция": "Opération",
    "ACCOUNT SETTINGS": "PARAMÈTRES DU COMPTE",
    "Фото профиля": "Photo de profil",
    "JPG, PNG или WEBP. Максимальный размер — 5 МБ.": "JPG, PNG ou WEBP. Taille maximale : 5 Mo.",
    "Загружаем...": "Téléversement...",
    "Изменить фото": "Modifier la photo",
    "Загрузить аватар": "Téléverser un avatar",
    "Имя пользователя": "Nom d’utilisateur",
    "Введите имя пользователя": "Saisissez un nom d’utilisateur",
    "От 2 до 24 символов. Это имя будут видеть другие участники.": "De 2 à 24 caractères. Ce nom sera visible par les autres membres.",
    "Сохраняем...": "Enregistrement...",
    "Сохранить имя пользователя": "Enregistrer le nom d’utilisateur",
    "Push-уведомления": "Notifications push",
    "Разрешите уведомления, чтобы получать важные сообщения.": "Autorisez les notifications pour recevoir les messages importants.",
    "Согласие и разрешение браузера сохраняются. Сервер доставки уведомлений ещё не подключён.": "Votre consentement et l’autorisation du navigateur sont enregistrés. Le serveur d’envoi des notifications n’est pas encore connecté.",
    "Включить push-уведомления": "Activer les notifications push",
    "ACCOUNT": "COMPTE",
    "Данные аккаунта": "Informations du compte",
    "Не указано": "Non renseigné",
    "Электронная почта": "Adresse e-mail",
    "Дата регистрации": "Date d’inscription",
    "Доступ к аккаунту защищён авторизацией 100¢ЕНТОВ. Никому не сообщайте пароль и коды подтверждения.": "Votre compte est protégé par l’authentification 100¢ЕНТОВ. Ne communiquez jamais votre mot de passe ni vos codes de vérification.",
    "Выйти из аккаунта": "Se déconnecter",
    "Удалить аккаунт навсегда?": "Supprimer définitivement le compte ?",
    "Будет удалена ваша учётная запись 100¢ЕНТОВ и связанные с ней данные. Это действие нельзя отменить.": "Votre compte 100¢ЕНТОВ et les données associées seront supprimés. Cette action est irréversible.",
    "Для подтверждения введите слово УДАЛИТЬ": "Saisissez SUPPRIMER pour confirmer",
    "УДАЛИТЬ": "SUPPRIMER",
    "Удаляем...": "Suppression...",
    "Удалить навсегда": "Supprimer définitivement",
    "Отмена": "Annuler",
    "Готово": "Terminé",
    "Информация отображается из записей вашего аккаунта. Разделы реальных выплат и микрообмена станут доступны после подключения платёжного партнёра.": "Les informations proviennent des enregistrements de votre compte. Les paiements réels et le micro-échange seront disponibles après l’intégration d’un partenaire de paiement.",
    "ЛИЧНЫЙ КАБИНЕТ": "ESPACE PERSONNEL",
    "Небольшие суммы.": "De petits montants.",
    "Большие возможности.": "De grandes possibilités.",
    "Платформа для небольших сумм, понятных условий и удобного управления аккаунтом.": "Une plateforme pour les petits montants, des conditions claires et une gestion simple du compte.",
    "Начать сейчас": "Commencer",
    "Уже есть аккаунт": "J’ai déjà un compte",
    "Прозрачные условия. Контроль над аккаунтом. Поддержка.": "Des conditions claires. Le contrôle de votre compte. Une assistance.",
    "Всё необходимое — в одном пространстве": "Tout le nécessaire au même endroit",
    "Понятные инструменты и личный кабинет — без лишней сложности.": "Des outils simples et un espace personnel, sans complexité inutile.",
    "Прозрачность": "Transparence",
    "Следите за статусами заявок и историей действий в личном кабинете.": "Suivez le statut de vos demandes et votre historique dans votre espace personnel.",
    "Изучайте возможности платформы и следите за обновлениями.": "Découvrez les fonctionnalités et suivez les actualités de la plateforme.",
    "Ваш следующий шаг начинается здесь": "Votre prochaine étape commence ici",
    "Создайте аккаунт и познакомьтесь с возможностями платформы.": "Créez un compte et découvrez les possibilités de la plateforme.",
    "DIGITAL PLATFORM": "PLATEFORME NUMÉRIQUE",
    "MOVE SMALL. THINK BIG.": "PETITS MONTANTS. GRANDES AMBITIONS.",
    "MICRO EXCHANGE": "MICRO-ÉCHANGE",
    "PLATFORM FIRST": "LA PLATEFORME D’ABORD",
    "100¢ЕНТОВ · PLATFORM": "100¢ЕНТОВ · PLATEFORME",
    "Обновления платформы": "Actualités de la plateforme",
    "Обновления платформы": "Actualités de la plateforme",
    "Открыть обновления": "Voir les actualités",
    "Информация о 100¢ЕНТОВ": "Informations sur 100¢ЕНТОВ",
    "Новости и полезная информация о платформе 100¢ЕНТОВ в одном месте.": "Actualités et informations utiles sur la plateforme 100¢ЕНТОВ au même endroit.",
    "Обновления платформы — сердце сообщества": "Actualités et nouveautés de 100¢ЕНТОВ",
    "Обмен от $1": "Échange dès 1 $",
    "Минимальная сумма обмена — эквивалент 1 доллара США.": "Montant minimum d’échange : l’équivalent de 1 dollar américain.",
    "Объявления": "Annonces",
    "Продам и Куплю": "Vendre et acheter",
    "Размещайте объявления о покупке и продаже криптовалюты от $1.": "Publiez des annonces d’achat et de vente de cryptomonnaies dès 1 $.",
    "Открыть объявления": "Voir les annonces",
    "Личный кабинет": "Espace personnel",
    "Управляйте профилем и своими объявлениями.": "Gérez votre profil et vos annonces."
  },
}

  const t = value => translations[language]?.[value] || value

  async function handleInstall() {
    if (isInstalled) {
      setNotice(t('Приложение уже установлено'))
      return
    }
    if (installPrompt) {
      try {
        await installPrompt.prompt()
        setInstallPrompt(null)
        setNotice(t('Установка приложения запущена'))
      } catch (error) {
        setNotice(t('Откройте меню браузера и выберите «Добавить на главный экран» или «Установить приложение».'))
      }
      return
    }
    setNotice(t('Откройте меню браузера и выберите «Добавить на главный экран» или «Установить приложение».'))
  }

  const referralLink = useMemo(
    () => `${location.origin}${import.meta.env.BASE_URL}?ref=${user?.id || 'YOUR_CODE'}`,
    [user]
  )

  async function signIn(e) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setNotice('')
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      })
      if (error) throw error
      setUser(data.user)
      setNotice('Вход выполнен.')
    } catch (error) {
      console.error('Ошибка входа:', error)
      setNotice('Ошибка входа: ' + (error.message || 'проверьте интернет-соединение'))
    } finally {
      setBusy(false)
    }
  }

  async function resendConfirmation() {
    if (busy) return
    const cleanEmail = email.trim()
    if (!cleanEmail || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(cleanEmail)) {
      setNotice('Сначала укажите правильный адрес электронной почты.')
      return
    }
    setBusy(true)
    setNotice('Отправляем письмо подтверждения...')
    try {
      const emailRedirectTo = new URL(import.meta.env.BASE_URL, location.origin).toString()
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: cleanEmail,
        options: { emailRedirectTo }
      })
      if (error) throw error
      setNotice('Если аккаунт ожидает подтверждения, письмо отправлено. Проверьте входящие и папку «Спам».')
    } catch (error) {
      console.error('Ошибка повторной отправки подтверждения:', error)
      setNotice('Не удалось отправить письмо: ' + (error.message || 'ошибка сервера'))
    } finally {
      setBusy(false)
    }
  }

  async function sendPasswordReset(e) {
    e.preventDefault()
    if (busy) return
    const cleanEmail = email.trim()
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setNotice('Введите правильный адрес электронной почты.')
      return
    }
    setBusy(true)
    setNotice('Отправляем ссылку для восстановления пароля...')
    try {
      const redirectTo = new URL(import.meta.env.BASE_URL, location.origin).toString()
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo })
      if (error) throw error
      setNotice('Если этот адрес зарегистрирован, на него придёт письмо со ссылкой для восстановления пароля. Проверьте также папку «Спам».')
    } catch (error) {
      console.error('Ошибка восстановления пароля:', error)
      setNotice('Не удалось отправить письмо: ' + (error.message || 'ошибка сервера'))
    } finally {
      setBusy(false)
    }
  }

  async function saveNewPassword(e) {
    e.preventDefault()
    if (busy) return
    if (password.length < 6) {
      setNotice('Новый пароль должен содержать не менее 6 символов.')
      return
    }
    if (password !== passwordConfirm) {
      setNotice('Пароли не совпадают. Проверьте оба поля.')
      return
    }
    setBusy(true)
    setNotice('Сохраняем новый пароль...')
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      setPassword('')
      setPasswordConfirm('')
      setAuthMode('login')
      setNotice('Пароль успешно изменён. Теперь можно войти с новым паролем.')
      await supabase.auth.signOut({ scope: 'local' })
      setUser(null)
    } catch (error) {
      console.error('Ошибка смены пароля:', error)
      setNotice('Не удалось изменить пароль: ' + (error.message || 'ссылка могла устареть'))
    } finally {
      setBusy(false)
    }
  }

  async function signUp() {
    if (busy) return
    const cleanEmail = email.trim()
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setNotice('Введите правильный адрес электронной почты.')
      return
    }
    if (password.length < 6) {
      setNotice('Пароль должен содержать не менее 6 символов.')
      return
    }
    const cleanUsername = signupUsername.trim()
    if (cleanUsername.length < 2 || cleanUsername.length > 24) {
      setNotice('Имя пользователя должно содержать от 2 до 24 символов.')
      return
    }
    if (!/^[\p{L}\p{N}_ .-]+$/u.test(cleanUsername)) {
      setNotice('Имя может содержать буквы, цифры, пробел, точку, дефис или подчёркивание.')
      return
    }

    setBusy(true)
    setNotice('Отправляем запрос на регистрацию...')
    try {
      const { data: existingNames, error: nameCheckError } = await supabase
        .from('user_profiles').select('user_id').ilike('username', cleanUsername).limit(1)
      if (nameCheckError) throw nameCheckError
      if (existingNames?.length) {
        setNotice('Это имя пользователя уже занято. Придумайте другое.')
        return
      }
      const ref = new URLSearchParams(location.search).get('ref')
      const emailRedirectTo = new URL(import.meta.env.BASE_URL, location.origin).toString()
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo,
          data: { username: cleanUsername, referral_code: ref, push_consent_status: 'pending', push_notifications_enabled: false }
        }
      })
      if (error) throw error

      if (data.session) {
        setUser(data.user)
        setNotice('Регистрация успешна. Вы вошли в аккаунт.')
      } else {
        setNotice('Запрос принят. Проверьте почту и подтвердите регистрацию, затем войдите.')
      }
    } catch (error) {
      console.error('Ошибка регистрации:', error)
      setNotice('Регистрация не выполнена: ' + (error.message || 'не удалось связаться с сервером'))
    } finally {
      setBusy(false)
    }
  }

  async function logout() {
    setBusy(true)
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      setUser(null)
      setIsAdmin(false)
      setEmail('')
      setPassword('')
      setPasswordConfirm('')
      setShowPassword(false)
      setAuthMode('login')
      setNotice('Вы вышли из аккаунта.')
    } catch (error) {
      setNotice('Ошибка выхода: ' + (error.message || 'неизвестная ошибка'))
    } finally {
      setBusy(false)
    }
  }

  async function deleteAccount(e) {
    e.preventDefault()
    if (!user || deleteBusy) return
    if (deletePhrase.trim().toUpperCase() !== 'УДАЛИТЬ') {
      setNotice('Для подтверждения введите слово УДАЛИТЬ.')
      return
    }
    setDeleteBusy(true)
    try {
      const { error } = await supabase.rpc('delete_my_account')
      if (error) throw error
      await supabase.auth.signOut({ scope: 'local' })
      setUser(null)
      setIsAdmin(false)
      setPushEnabled(false)
      setProfileSettingsOpen(false)
      setDeleteDialogOpen(false)
      setDeletePhrase('')
      setEmail('')
      setPassword('')
      setPasswordConfirm('')
      setAuthMode('login')
      setTab('home')
      setNotice('Аккаунт и связанные с ним данные удалены.')
    } catch (error) {
      setNotice('Не удалось удалить аккаунт: ' + (error.message || 'серверная операция не настроена'))
    } finally {
      setDeleteBusy(false)
    }
  }


  async function addListing(e) {
    e.preventDefault()
    if (!user) { setNotice('Чтобы выставить юнит, войдите в аккаунт.'); return }
    const q = 1
    const p = Number(price)
    if (!['USDT','BTC','ETH','TON','USDC'].includes(assetCode)) {
      setNotice('Выберите криптовалюту для объявления.')
      return
    }
    if (!Number.isFinite(p) || p <= 0) {
      setNotice('Укажите корректную цену за одну карточку.')
      return
    }
    setBusy(true)
    try {
      const { data, error } = await supabase.rpc('create_market_listing_with_currency', {
        p_quantity: q, p_price: p, p_asset_code: assetCode
      })
      if (error) throw error
      setNotice('Объявление создано. Выставлена одна карточка. Пока объявление активно, этот юнит нельзя перевести другому пользователю.')
      setListingPage(1)
      setSelectedListing(null)
      await Promise.all([loadMarketplace(1), loadFinancialData()])
    } catch (error) {
      setNotice('Не удалось выставить юниты: ' + (error.message || 'ошибка операции'))
    } finally {
      setBusy(false)
    }
  }

  async function cancelOwnListing(item) {
    if (!user || !item?.id || !item.isMine || busy) return
    if (!window.confirm(t('Удалить это объявление? Юниты вернутся в вашу коллекцию.'))) return
    setBusy(true)
    try {
      // The secure database action marks the listing as cancelled and releases its cards.
      // Keeping the record preserves the transaction/audit history.
      const { error } = await supabase.rpc('cancel_own_market_listing', { p_listing_id: item.id })
      if (error) throw error
      setNotice(t('Объявление удалено. Юниты возвращены в вашу коллекцию.'))
      await Promise.all([loadMarketplace(listingPage), loadFinancialData()])
    } catch (error) {
      setNotice(t('Не удалось удалить объявление: ') + (error.message || 'ошибка операции'))
    } finally {
      setBusy(false)
    }
  }

  const nav = [
    ['home', t('Обзор'), Home],
    ['sellBoard', t('Продам'), ArrowLeftRight],
    ['buyBoard', t('Куплю'), ArrowLeftRight],
    ['profile', t('Профиль'), UserRound],
    ['support', t('Поддержка'), Mail]
  ]
  const title = nav.find(x => x[0] === tab)?.[1] || (tab === 'admin' ? 'Администратор' : 'Обзор')
  const listingUnitPrice = Math.max(0, Number(price) || 0)
  const listingQuantity = 1
  const showListingPreview = Number.isInteger(listingQuantity) && listingQuantity > 0 && Number.isFinite(listingUnitPrice) && listingUnitPrice > 0 && ['USDT','BTC','ETH','TON','USDC'].includes(assetCode)
  const listingUnitNet = Math.round(listingUnitPrice * 0.95 * 100) / 100
  const listingGross = Math.round(listingUnitPrice * listingQuantity * 100) / 100
  const listingFee = Math.round(listingGross * 0.05 * 100) / 100
  const listingNet = Math.round((listingGross - listingFee) * 100) / 100
  const money = value => value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 8 })

  const page = <div className="app-shell">
    <header className="topbar">
      <button className="icon-btn top-menu-toggle" type="button" aria-label={menu ? "Закрыть меню" : "Открыть меню"} onClick={() => setMenu(!menu)}>
        {menu ? <X /> : <Menu />}
      </button>
      <div className="brand-mark">
        <BrandLogo className="brand-coin brand-symbol-img" />
        <span className="brand-wordmark">100<span className="brand-cent">¢</span>ЕНТОВ</span>
      </div>
      <div className="top-actions">
        <div className="exchange-from-badge" title={t('Минимальная сумма обмена — эквивалент 1 доллара США.')}><b>{t('Обмен от $1')}</b><span>{t('Минимальная сумма обмена — эквивалент 1 доллара США.')}</span></div>
        <label className="language-picker" aria-label="Language"><span>🌐</span><select value={language} onChange={e => setLanguage(e.target.value)}><option value="uk">Українська</option><option value="ru">Русский</option><option value="en">English</option><option value="de">Deutsch</option><option value="fr">Français</option></select></label>
        <span className="status"><i /> ONLINE</span>

      </div>
    </header>

    <div className="layout">
      <aside className={`sidebar ${menu ? 'open' : ''}`}>
        <div className="side-label">{t('МЕНЮ')}</div>
        {nav.map(([id, label, Icon]) => (
          <button key={id} type="button" className={`nav-item ${tab === id ? 'active' : ''}`}
            onClick={() => { setTab(id); setMenu(false) }}>
            <Icon size={19} />{label}
          </button>
        ))}
        <button type="button" className="nav-item install-menu-item" onClick={() => { handleInstall(); setMenu(false) }}><Download size={19} />{isInstalled ? t('Приложение установлено') : t('Скачать приложение')}</button>
        <div className="side-spacer" />
        {isAdmin && <button type="button" className={`nav-item ${tab === 'admin' ? 'active' : ''}`}
          onClick={() => { setTab('admin'); setMenu(false) }}>
          <Shield size={19} /> {t('Администрирование')}
        </button>}
        <div className="sidebar-foot">100¢ЕНТОВ <span>v1.0 PWA</span></div>
      </aside>

      <main className="main">
        <div className={`page-head ${tab === 'home' ? 'page-head-home' : ''}`}>
          <div><div className="eyebrow">{t('100¢ЕНТОВ · МАЛЕНЬКИЕ СУММЫ')}</div>{tab !== 'home' && <h1>{title}</h1>}</div>
          {tab !== 'home' && <div className="avatar">{user?.user_metadata?.avatar_url ? <img src={user.user_metadata.avatar_url} alt="Аватар" /> : (user?.email?.[0]?.toUpperCase() || 'G')}</div>}
        </div>

        {notice && <div className="notice" role="status">
          <span>{notice}</span><button type="button" aria-label="Закрыть" onClick={() => setNotice('')}>×</button>
        </div>}


        {tab === 'home' && <>
          <section className="overview-hero">
            <div className="overview-hero-glow overview-glow-one"/>
            <div className="overview-hero-glow overview-glow-two"/>
            <div className="overview-hero-content">
              <div className="overview-kicker"><span className="overview-live-dot"/> 100¢ЕНТОВ <i/> {t("ЦИФРОВАЯ ПЛАТФОРМА")}</div>
              <h2>{t("Маленькие суммы.")}<br/><span>{t("Понятный обмен.")}</span></h2>
              <p>{t("Покупка и продажа криптовалюты от эквивалента $1 — просто и без лишних разделов.")}</p>
              <div className="overview-minimum">{t("Обмен от")} <strong>$1</strong></div>
              <div className="overview-actions">
                <button type="button" className="overview-primary" onClick={() => setTab('sellBoard')}><ArrowLeftRight size={20}/> {t("Перейти к микрообмену")}</button>
                <button type="button" className="overview-secondary" onClick={() => setTab('profile')}><UserRound size={18}/> {t("Мой кабинет")}</button>
              </div>
              <div className="overview-trust-line"><Shield size={15}/> {t("Объявления модерируются. Поддержка — внутри платформы.")}</div>
            </div>
            <div className="overview-visual" aria-label="Логотип 100¢ЕНТОВ">
              <div className="overview-orbit orbit-a"/>
              <div className="overview-orbit orbit-b"/>
              <div className="overview-core" aria-label="100 центов">
                <svg viewBox="0 0 300 300" role="img" aria-hidden="true">
                  <defs>
                    <linearGradient id="overviewArrow" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#13f4ff"/><stop offset="1" stopColor="#0089e9"/></linearGradient>
                    <filter id="overviewGlow"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                  </defs>
                  <circle cx="150" cy="150" r="139" fill="#03152e" stroke="#00bdf4" strokeWidth="5"/>
                  <circle cx="150" cy="150" r="125" fill="none" stroke="#0877bd" strokeWidth="4"/>
                  <path d="M55 140 A105 105 0 0 1 229 79" fill="none" stroke="url(#overviewArrow)" strokeWidth="17" strokeLinecap="round" filter="url(#overviewGlow)"/>
                  <path d="M215 43 L270 83 L204 91 Z" fill="#08d9fa" filter="url(#overviewGlow)"/>
                  <path d="M245 160 A105 105 0 0 1 71 221" fill="none" stroke="url(#overviewArrow)" strokeWidth="17" strokeLinecap="round" filter="url(#overviewGlow)"/>
                  <path d="M84 257 L29 217 L95 209 Z" fill="#08d9fa" filter="url(#overviewGlow)"/>
                  <text x="150" y="169" textAnchor="middle" fontSize="68" fontWeight="800" fontStyle="italic" fill="#f7fbff">100<tspan fill="#ffc43d">¢</tspan></text>
                </svg>
              </div>
            </div>
          </section>

          <section className="overview-intro">
            <div><span className="eyebrow">{t("ПЛАТФОРМА 100¢ЕНТОВ")}</span><h3>{t("Всё важное — в одном месте")}</h3></div>
            <p>{t("Удобные инструменты, личный кабинет и поддержка — без лишнего шума и сложных интерфейсов.")}</p>
          </section>
          <div className="overview-feature-grid overview-feature-grid-compact">
            <button type="button" className="overview-feature overview-feature-compact feature-cyan" onClick={() => setTab('sellBoard')}>
              <span className="overview-feature-icon"><ArrowLeftRight size={20}/></span><span className="overview-feature-copy"><b>{t("Продам")}</b><small>{t("Открыть объявление")}</small></span><span className="overview-feature-arrow">›</span>
            </button>
            <button type="button" className="overview-feature overview-feature-compact feature-green" onClick={() => setTab('buyBoard')}>
              <span className="overview-feature-icon"><ArrowLeftRight size={20}/></span><span className="overview-feature-copy"><b>{t("Куплю")}</b><small>{t("Открыть объявление")}</small></span><span className="overview-feature-arrow">›</span>
            </button>
            <button type="button" className="overview-feature overview-feature-compact feature-violet" onClick={() => setTab('profile')}>
              <span className="overview-feature-icon"><UserRound size={20}/></span><span className="overview-feature-copy"><b>{t("Личный кабинет")}</b><small>{t("Открыть кабинет")}</small></span><span className="overview-feature-arrow">›</span>
            </button>
            <button type="button" className="overview-feature overview-feature-compact feature-cyan" onClick={() => setTab('support')}>
              <span className="overview-feature-icon"><Mail size={20}/></span><span className="overview-feature-copy"><b>{t("Поддержка")}</b><small>{t("Связаться с нами")}</small></span><span className="overview-feature-arrow">›</span>
            </button>
          </div>

          <section className="overview-bottom">
            <div className="overview-bottom-icon"><Shield size={28}/></div>
            <h3>{t("Строим платформу, которой можно доверять")}</h3>
            <span className="overview-bottom-arrow">›</span>
          </section>
        </>}
 
        {tab === 'sellBoard' && <MicroBoard key="sell-board" directionFilter="sell" supabaseClient={supabase} user={user} isAdmin={isAdmin} isModerator={isModerator} language={language} onNotice={setNotice} />}
        {tab === 'buyBoard' && <MicroBoard key="buy-board" directionFilter="buy" supabaseClient={supabase} user={user} isAdmin={isAdmin} isModerator={isModerator} language={language} onNotice={setNotice} />}

        {tab === 'profile' && <section className="account-page">
          <div className="account-hero">
            <div className="account-identity">
              <div className="account-avatar">{user?.user_metadata?.avatar_url ? <img src={user.user_metadata.avatar_url} alt="Аватар профиля" /> : <span>{(user?.user_metadata?.username || user?.email || 'U').slice(0,1).toUpperCase()}</span>}</div>
              <div className="account-identity-copy">
                <span className="account-kicker">100¢ЕНТОВ · ЛИЧНЫЙ КАБИНЕТ</span>
                <h2>{user?.user_metadata?.username || 'Участник VORTEX'}</h2>
                <p>{user?.email}</p>
                <span className="account-status"><i /> Аккаунт активен</span>
              </div>
            </div>
            <div className="account-hero-actions">
              <button type="button" className="outline" onClick={() => setProfileSettingsOpen(true)}><UserRound size={16}/>Настройки профиля</button>
              <button type="button" className="primary" onClick={() => setTab('sellBoard')}><ArrowLeftRight size={16}/>Мои объявления</button>
            </div>
          </div>

          <section className="panel account-activity">
            <div className="account-section-heading"><div><span className="eyebrow">100¢ЕНТОВ</span><h3>Ваши объявления</h3></div><ArrowLeftRight size={20}/></div>
            <p className="muted">Здесь вы можете управлять своими предложениями о покупке и продаже криптовалюты.</p>
            <button type="button" className="primary" onClick={() => setTab('sellBoard')}>Открыть мои объявления</button>
          </section>

          {profileSettingsOpen && <div className="profile-settings-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setProfileSettingsOpen(false) }}>
            <section className="profile-settings-panel" role="dialog" aria-modal="true" aria-labelledby="profile-settings-title">
              <div className="profile-settings-heading">
                <div><span className="eyebrow">ACCOUNT SETTINGS</span><h3 id="profile-settings-title">Настройки профиля</h3></div>
                <button type="button" className="icon-button" aria-label="Закрыть" onClick={() => setProfileSettingsOpen(false)}><X size={20}/></button>
              </div>
              <div className="profile-avatar-card">
                <div className="profile-avatar-preview">
                  {user?.user_metadata?.avatar_url ? <img src={user.user_metadata.avatar_url} alt="Аватар профиля"/> : <UserRound size={34}/>}
                </div>
                <div className="profile-avatar-copy">
                  <b>Фото профиля</b>
                  <span>JPG, PNG или WEBP. Максимальный размер — 5 МБ.</span>
                  <div className="profile-avatar-actions">
                    <label className="primary avatar-upload-label">
                      {avatarBusy ? 'Загружаем...' : user?.user_metadata?.avatar_url ? 'Изменить фото' : 'Загрузить аватар'}
                      <input type="file" accept="image/jpeg,image/png,image/webp" disabled={avatarBusy} onChange={uploadAvatar}/>
                    </label>
                    {user?.user_metadata?.avatar_path && <button type="button" className="outline" onClick={removeAvatar} disabled={avatarBusy}>Удалить</button>}
                  </div>
                </div>
              </div>
              <form className="profile-settings-form" onSubmit={saveUsername}>
                <label htmlFor="profile-username">Имя пользователя</label>
                <input id="profile-username" value={username} onChange={event => setUsername(event.target.value)} minLength={2} maxLength={24} placeholder="Введите имя пользователя" autoComplete="nickname"/>
                <small>От 2 до 24 символов. Это имя будут видеть другие участники.</small>
                <button type="submit" className="primary full" disabled={usernameBusy}>{usernameBusy ? 'Сохраняем...' : 'Сохранить имя пользователя'}</button>
              </form>
              <div className="push-settings-row">
                <div className="push-settings-copy">
                  <b>Push-уведомления</b>
                  <span>{pushServerReady ? 'Разрешите уведомления, чтобы получать важные сообщения.' : 'Согласие и разрешение браузера сохраняются. Сервер доставки уведомлений ещё не подключён.'}</span>
                </div>
                <label className="push-switch" aria-label="Включить push-уведомления">
                  <input type="checkbox" checked={pushEnabled} disabled={pushBusy} onChange={event => savePushPreference(event.target.checked)}/>
                  <span className="push-switch-track"/>
                </label>
              </div>
              <section className="profile-account-info">
                <div className="account-section-heading"><div><span className="eyebrow">ACCOUNT</span><h3>Данные аккаунта</h3></div><UserRound size={20}/></div>
                <div className="account-detail-row"><span>Имя пользователя</span><b>{user?.user_metadata?.username || 'Не указано'}</b></div>
                <div className="account-detail-row"><span>Электронная почта</span><b>{user?.email || '—'}</b></div>
                <div className="account-detail-row"><span>Дата регистрации</span><b>{user?.created_at ? new Date(user.created_at).toLocaleDateString(({ ru: 'ru-RU', uk: 'uk-UA', en: 'en-GB', de: 'de-DE', fr: 'fr-FR' })[language] || 'ru-RU') : '—'}</b></div>
                <div className="account-security-note"><Shield size={17}/><span>Доступ к аккаунту защищён авторизацией 100¢ЕНТОВ. Никому не сообщайте пароль и коды подтверждения.</span></div>
              </section>
              <div className="profile-account-actions">
                <button type="button" className="outline full" onClick={() => { setProfileSettingsOpen(false); logout() }} disabled={busy}><ArrowLeftRight size={16}/>Выйти из аккаунта</button>
                <button type="button" className="profile-delete-button full" onClick={() => { setDeletePhrase(''); setDeleteDialogOpen(true) }} disabled={deleteBusy}><X size={16}/>Удалить аккаунт</button>
              </div>
              {deleteDialogOpen && <div className="profile-delete-confirm">
                <h4>Удалить аккаунт навсегда?</h4>
                <p>Будет удалена ваша учётная запись 100¢ЕНТОВ и связанные с ней данные. Это действие нельзя отменить.</p>
                <form onSubmit={deleteAccount}>
                  <label htmlFor="delete-account-confirm">Для подтверждения введите слово УДАЛИТЬ</label>
                  <input id="delete-account-confirm" value={deletePhrase} onChange={event => setDeletePhrase(event.target.value)} autoComplete="off" placeholder="УДАЛИТЬ"/>
                  <div className="profile-delete-actions">
                    <button type="button" className="outline" onClick={() => setDeleteDialogOpen(false)} disabled={deleteBusy}>Отмена</button>
                    <button type="submit" className="profile-delete-button" disabled={deleteBusy || deletePhrase.trim().toUpperCase() !== 'УДАЛИТЬ'}>{deleteBusy ? 'Удаляем...' : 'Удалить навсегда'}</button>
                  </div>
                </form>
              </div>}
              {notice && <p className="profile-settings-notice" role="status">{notice}</p>}
              <button type="button" className="outline full" onClick={() => setProfileSettingsOpen(false)}>Готово</button>
            </section>
          </div>}
          <p className="account-footnote">Ваш аккаунт, имя пользователя и настройки профиля. Объявления доступны в отдельном разделе.</p>
        </section>}


        {tab === 'support' && <SupportInbox supabaseClient={supabase} user={user} isAdmin={isAdmin} isModerator={isModerator} language={language} onNotice={setNotice} />}

        {tab === 'admin' && <div>
          <div className="panel">
            <div className="admin-head"><Shield /><h2>Панель администратора</h2></div>
            {adminLoading ? <p className="muted">Проверка прав доступа...</p>
              : !user ? <p className="muted">Войдите в аккаунт</p>
              : !isAdmin ? <p className="muted">Доступ закрыт. У вас нет прав администратора.</p>
              : <>
                <p className="muted">Права администратора подтверждены. Ниже отображаются данные из базы Supabase.</p>
                <button type="button" className="primary" onClick={loadAdminData} disabled={adminDataLoading}>
                  {adminDataLoading ? 'Обновление...' : 'Обновить данные'}
                </button>
              </>}
          </div>
          {user && isAdmin && <div className="panel">
            <button type="button" className="outline admin-section-toggle" style={{ width: '100%', minHeight: '44px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left' }} aria-expanded={adminOpenSection === 'users'} onClick={() => setAdminOpenSection(value => value === 'users' ? '' : 'users')}>
              <span>Зарегистрированные пользователи</span><span>{adminUsers.length} в выборке {adminOpenSection === 'users' ? '↑' : '↓'}</span>
            </button>
            {adminOpenSection === 'users' && <>
            <p className="muted">Список берётся напрямую из защищённого реестра аккаунтов Supabase Auth. Здесь отображаются и новые регистрации, даже если пользователь ещё не заполнил профиль.</p>
            <form className="listing-form" onSubmit={e => { e.preventDefault(); loadAdminUsers(); }}>
              <label>Поиск по email, имени или ID пользователя
                <input value={adminUserSearch} onChange={e => setAdminUserSearch(e.target.value)} placeholder="Введите email, имя или UUID" />
              </label>
              <div className="admin-user-toolbar">
                <button type="submit" className="primary" disabled={adminUsersLoading}>{adminUsersLoading ? 'Поиск...' : 'Найти пользователей'}</button>
                <button type="button" className="outline" onClick={() => { setAdminUserSearch(''); loadAdminUsers('', 0); }} disabled={adminUsersLoading}>Показать всех</button>
              </div>
            </form>
            {adminUsersLoading ? <p className="muted">Загружаем пользователей...</p>
              : adminUsers.length === 0 ? <p className="muted">Пользователи не найдены.</p>
              : <>
                <p className="muted">Найдено в текущей выборке: {adminUsers.length}. Максимум 200 записей за запрос.</p>
                <div style={{ overflowX: 'auto', width: '100%' }}>
                  <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: '760px', fontSize: '12px', textAlign: 'left' }}>
                    <thead><tr>
                      {['Email','Имя','Реферальный код','Дата регистрации','Почта','Последний вход','ID пользователя','Статус','Действие'].map(label => <th key={label} style={{ padding: '9px', borderBottom: '1px solid #51416f', color: '#27e5d2', whiteSpace: 'nowrap' }}>{label}</th>)}
                    </tr></thead>
                    <tbody>
                      {adminUsers.map(row => {
                        const blocked = row.is_blocked === true
                        return <tr key={row.user_id}>
                          <td style={{ padding: '9px', borderBottom: '1px solid #252438' }}>{row.email || '—'}</td>
                          <td style={{ padding: '9px', borderBottom: '1px solid #252438' }}>{row.username || '—'}</td>
                          <td style={{ padding: '9px', borderBottom: '1px solid #252438' }}>{row.referral_code || '—'}</td>
                          <td style={{ padding: '9px', borderBottom: '1px solid #252438', whiteSpace: 'nowrap' }}>{row.created_at ? new Date(row.created_at).toLocaleString('ru-RU') : '—'}</td>
                          <td style={{ padding: '9px', borderBottom: '1px solid #252438' }}>{row.email_confirmed_at ? 'Подтверждена' : 'Ожидает подтверждения'}</td>
                          <td style={{ padding: '9px', borderBottom: '1px solid #252438', whiteSpace: 'nowrap' }}>{row.last_sign_in_at ? new Date(row.last_sign_in_at).toLocaleString('ru-RU') : 'Ещё не входил'}</td>
                          <td style={{ padding: '9px', borderBottom: '1px solid #252438', maxWidth: '190px', overflowWrap: 'anywhere' }}>{row.user_id}</td>
                          <td style={{ padding: '9px', borderBottom: '1px solid #252438' }}>{blocked ? 'Заблокирован' : 'Активен'}</td>
                          <td style={{ padding: '9px', borderBottom: '1px solid #252438' }}>
                            {row.user_id !== user.id && <button type="button" className="outline admin-row-action" disabled={adminActionBusy} onClick={() => runAdminAction('admin_set_user_block', { p_user_id: row.user_id, p_blocked: !blocked, p_reason: blocked ? null : 'Блокировка администратором' }, blocked ? 'Аккаунт разблокирован.' : 'Аккаунт заблокирован.')}>{blocked ? 'Разблокировать' : 'Заблокировать'}</button>}
                          </td>
                        </tr>
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="admin-user-toolbar" style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', marginTop: '14px' }}>
                  <button type="button" className="outline" disabled={adminUsersLoading || adminUserOffset === 0} onClick={() => loadAdminUsers(adminUserSearch, Math.max(0, adminUserOffset - 200))}>Назад</button>
                  <span className="muted">Записи {adminUserOffset + 1}–{adminUserOffset + adminUsers.length}</span>
                  <button type="button" className="outline" disabled={adminUsersLoading || !adminUsersHasMore} onClick={() => loadAdminUsers(adminUserSearch, adminUserOffset + 200)}>Далее</button>
                </div>
              </>}
            </>}
          </div>}
          {user && isAdmin && <div className="panel analytics-panel">
            <button type="button" className="outline admin-section-toggle" style={{ width: '100%', minHeight: '44px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left' }} aria-expanded={adminOpenSection === 'analytics'} onClick={() => setAdminOpenSection(value => value === 'analytics' ? '' : 'analytics')}>
              <span>Статистика посещаемости</span><span>{adminOpenSection === 'analytics' ? '↑' : '↓'}</span>
            </button>
            {adminOpenSection === 'analytics' && <>
            <div className="admin-head"><Users /><h2>{t('Статистика посещаемости')}</h2></div>
            {analytics.error ? <p className="muted">{analytics.error}. Выполните SQL-файл настройки аналитики в Supabase.</p> : <div className="admin-stats-grid">
              <Stat label="ВСЕ ПОСЕЩЕНИЯ" value={analytics.total} icon={<Users />} />
              <Stat label="СЕГОДНЯ" value={analytics.today} icon={<Home />} />
              <Stat label="ЗА 7 ДНЕЙ" value={analytics.week} icon={<CreditCard />} />
              <Stat label="УНИКАЛЬНЫЕ СЕССИИ · 7 ДНЕЙ" value={analytics.unique} icon={<UserRound />} />
            </div>}
            <button type="button" className="outline" onClick={loadAnalytics}>Обновить статистику</button>
            <p className="muted">Считаются посещения страниц и анонимные сессии. IP-адреса и личные данные посетителей не сохраняются.</p>
            </>}
          </div>}
          {user && isAdmin && adminData.map(table => {
            const columns = table.rows.length ? Object.keys(table.rows[0]) : []
            return <div className="panel" key={table.name}>
              <button type="button" className="outline admin-section-toggle" style={{ width: '100%', minHeight: '44px', margin: '0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left' }} aria-expanded={adminOpenSection === table.name} onClick={() => setAdminOpenSection(value => value === table.name ? '' : table.name)}>
                <span>{table.label}</span>
                <span style={{ whiteSpace: 'nowrap', marginLeft: '10px' }}>{table.name === 'admin_audit_log' ? adminAuditCount : table.rows.length} {table.name === 'admin_audit_log' ? 'действий' : 'записей'} {adminOpenSection === table.name ? '↑' : '↓'}</span>
              </button>
              {adminOpenSection === table.name && (table.error
                ? <p className="muted">Ошибка загрузки: {table.error}</p>
                : table.rows.length === 0
                  ? <p className="muted">Записей пока нет.</p>
                  : <>
                    {table.name === 'admin_audit_log' ? <div className="admin-user-toolbar" style={{ alignItems: 'center', margin: '10px 0 14px' }}>
                      <span className="muted">Страница {adminAuditPage + 1} · всего действий: {adminAuditCount} · показано: {table.rows.length}</span>
                      <button type="button" className="outline" disabled={adminAuditPage === 0 || adminDataLoading} onClick={() => { const next = Math.max(0, adminAuditPage - 1); setAdminAuditPage(next); loadAdminData(next) }}>← Новее</button>
                      <button type="button" className="outline" disabled={(adminAuditPage + 1) * ADMIN_AUDIT_PAGE_SIZE >= adminAuditCount || adminDataLoading} onClick={() => { const next = adminAuditPage + 1; setAdminAuditPage(next); loadAdminData(next) }}>Старее →</button>
                    </div> : <p className="muted">Показано записей: {table.rows.length} (максимум 50)</p>}
                    <div style={{ overflowX: 'auto', width: '100%' }}>
                      <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: '520px', fontSize: '11px', textAlign: 'left' }}>
                        <thead><tr>
                          {columns.map(column => <th key={column} style={{ padding: '9px', borderBottom: '1px solid #51416f', color: '#27e5d2', whiteSpace: 'nowrap' }}>{column}</th>)}
                          <th style={{ padding: '9px', borderBottom: '1px solid #51416f', color: '#27e5d2' }}>Действия</th>
                        </tr></thead>
                        <tbody>
                          {table.rows.map((row, rowIndex) => <tr key={row.id || rowIndex}>
                            {columns.map(column => {
                              const value = row[column]
                              const display = value == null ? '—' : typeof value === 'object' ? JSON.stringify(value) : String(value)
                              return <td key={column} style={{ padding: '9px', borderBottom: '1px solid #252438', verticalAlign: 'top', maxWidth: '260px', overflowWrap: 'anywhere' }}>{display}</td>
                            })}
                            <td style={{ padding: '9px', borderBottom: '1px solid #252438', whiteSpace: 'nowrap' }}>
                              {table.name === 'micro_exchange_requests' && ['pending', 'reviewing'].includes(row.status) && <>
                                {row.status === 'pending' && <button type="button" className="outline admin-row-action" disabled={adminActionBusy} onClick={() => runAdminAction('admin_review_micro_exchange', { p_request_id: row.id, p_status: 'reviewing', p_note: 'Заявка взята на ручную проверку.' }, 'Заявка Micro Exchange взята на проверку.')}>На проверку</button>}
                                <button type="button" className="outline admin-row-action" disabled={adminActionBusy} onClick={() => runAdminAction('admin_review_micro_exchange', { p_request_id: row.id, p_status: 'rejected', p_note: 'Отклонено администратором.' }, 'Заявка Micro Exchange отклонена.')}>Отклонить</button>
                              </>}
                            </td>
                          </tr>)}
                        </tbody>
                      </table>
                    </div>
                  </>)}
            </div>
          })}
          {user && isAdmin && adminDataLoading && adminData.length === 0 && <p className="muted">Загружаем таблицы базы данных...</p>}
        </div>}

        {pushPromptOpen && user && <div className="push-consent-backdrop" role="dialog" aria-modal="true" aria-labelledby="push-consent-title">
          <section className="push-consent-panel">
            <div className="push-consent-icon">♢</div>
            <h2 id="push-consent-title">Разрешить уведомления 100¢ЕНТОВ?</h2>
            <p>Будем присылать важные сообщения о вашем аккаунте и работе платформы. Вы сможете в любой момент отключить их в настройках профиля.</p>
            <button type="button" className="primary full" disabled={pushBusy} onClick={() => savePushPreference(true)}>{pushBusy ? 'Сохраняем...' : 'Согласен получать'}</button>
            <button type="button" className="outline full" disabled={pushBusy} onClick={() => savePushPreference(false)}>Не согласен</button>
          </section>
        </div>}
        <footer>© 2026 100¢ЕНТОВ <span>МАЛЕНЬКИЕ СУММЫ · ПРОСТЫЕ ОБМЕНЫ</span></footer>
      </main>
    </div>
  </div>

  if (authLoading) return <div className="public-loading"><div className="brand-mark"><BrandLogo className="brand-coin brand-symbol-img" /><span className="brand-wordmark">100<span className="brand-cent">¢</span>ЕНТОВ</span></div><p>Проверяем вход в аккаунт...</p></div>

  if (!user) {
    const openPublicAuth = mode => {
      setAuthMode(mode)
      setPublicAuthOpen(true)
      setNotice('')
    }
    const publicPage = <div className="public-shell cents-landing">
      <header className="cents-topbar">
        <a className="cents-brand" href="#top" aria-label="100 центов — главная">
          <PublicCentLogo className="cents-brand-logo" />
          <span>100<span>¢</span>ЕНТОВ</span>
        </a>
        <nav className="cents-desktop-nav" aria-label="Основная навигация">
          <a href="#how-it-works">Как это работает</a>
          <a href="#advantages">Преимущества</a>
          <a href="#questions">Вопросы</a>
        </nav>
        <div className="cents-top-actions">
          <label className="cents-language" aria-label="Язык"><span>◎</span><select value={language} onChange={e => setLanguage(e.target.value)}><option value="uk">Українська</option><option value="ru">Русский</option><option value="en">English</option><option value="de">Deutsch</option><option value="fr">Français</option></select></label>
          <button type="button" className="cents-login-link" onClick={() => openPublicAuth('login')}>Войти</button>
          <button type="button" className="cents-exchange" onClick={() => openPublicAuth('signup')}>Начать обмен <ArrowLeftRight size={17}/></button>
        </div>
        <button className="cents-menu-button" type="button" aria-label={menu ? "Закрыть меню" : "Открыть меню"} onClick={() => setMenu(!menu)}>
          {menu ? <X size={24}/> : <Menu size={24}/>}
        </button>
        {menu && <div className="cents-menu-popover">
          <a href="#how-it-works" onClick={() => setMenu(false)}>Как это работает</a>
          <a href="#advantages" onClick={() => setMenu(false)}>Преимущества</a>
          <a href="#questions" onClick={() => setMenu(false)}>Вопросы и ответы</a>
          <button type="button" onClick={() => { setMenu(false); openPublicAuth('login') }}>Войти в аккаунт</button>
          <button type="button" onClick={() => { setMenu(false); openPublicAuth('signup') }}>Создать аккаунт</button>
        </div>}
      </header>
      <main className="cents-main" id="top">
        {publicInfoPage ? <section className="public-info-page cents-info-page">
          <button type="button" className="outline public-back" onClick={() => setPublicInfoPage('')}>← На главную</button>
          {publicInfoPage === 'terms' ? <>
            <h1>Пользовательское соглашение</h1>
            <p>Здесь будут опубликованы правила размещения объявлений, использования аккаунта и обращения в службу поддержки.</p>
          </> : <>
            <h1>FAQ — Частые вопросы</h1>
            <div className="public-faq-list">
              <article><h3>Что такое 100¢ЕНТОВ?</h3><p>100¢ЕНТОВ — доска объявлений для небольших обменов криптовалюты. Доступны два раздела: «Продам» и «Куплю». Минимальная сумма — эквивалент $1.</p></article>
              <article><h3>Как создать аккаунт?</h3><p>Нажмите «Создать аккаунт» и следуйте инструкциям на экране.</p></article>
              <article><h3>Как войти в свой аккаунт?</h3><p>Нажмите «Войти» и укажите email и пароль, использованные при регистрации.</p></article>
              <article><h3>Где обратиться за помощью?</h3><p>Войдите в аккаунт и откройте раздел «Поддержка» в меню сайта.</p></article>
              <article><h3>Как установить приложение?</h3><p>Откройте меню браузера и выберите «Установить приложение» или «Добавить на главный экран», если такая возможность доступна.</p></article>
            </div>
          </>}
        </section> : <>
          <section className="cents-hero-v2">
            <div className="cents-hero-grid" aria-hidden="true"/>
            <div className="cents-hero-copy-v2">
              <div className="cents-overline"><i/> НЕБОЛЬШИЕ СУММЫ. БОЛЬШИЕ ВОЗМОЖНОСТИ.</div>
              <div className="cents-hero-title">Твой обмен.<br/><span>Твои правила.</span></div>
              <p>Покупай и продавай криптовалюту через объявления сообщества. Начни с суммы от <b>$1</b> — без перегруженного интерфейса.</p>
              <div className="cents-hero-cta">
                <button type="button" className="cents-primary-v2" onClick={() => openPublicAuth('signup')}>Создать аккаунт <ArrowLeftRight size={20}/></button>
                <button type="button" className="cents-secondary-v2" onClick={() => openPublicAuth('login')}><UserRound size={19}/> Уже есть аккаунт</button>
              </div>
              <div className="cents-proof-row">
                <span><Shield size={17}/> Модерация объявлений</span>
                <span><Mail size={17}/> Поддержка на платформе</span>
              </div>
            </div>
            <div className="cents-hero-art">
              <div className="cents-art-halo"/>
              <div className="cents-art-ring cents-art-ring-a"/>
              <div className="cents-art-ring cents-art-ring-b"/>
              <div className="cents-art-logo"><img src={`${import.meta.env.BASE_URL}100c-logo.webp`} alt="Оригинальный логотип 100 центов"/></div>
              <div className="cents-float-chip cents-float-one"><span className="cents-chip-dot"/> ОБМЕН ОТ <b>$1</b></div>
              <div className="cents-float-chip cents-float-two"><ArrowLeftRight size={16}/> BUY <span> / </span> SELL</div>
              <div className="cents-art-caption">100¢ЕНТОВ <span>•</span> МАЛЕНЬКИЕ СУММЫ</div>
            </div>
            <div className="cents-hero-bottom"><span>ПОНЯТНО</span><i/><span>УДОБНО</span><i/><span>ПО ДЕЛУ</span><b>01 / 03</b></div>
          </section>

          <section className="cents-metrics" aria-label="Основные условия">
            <article><span className="cents-metric-icon"><Gem size={20}/></span><div><b>От $1</b><small>Минимальная сумма</small></div></article>
            <article><span className="cents-metric-icon"><ArrowLeftRight size={20}/></span><div><b>2 направления</b><small>Покупка и продажа</small></div></article>
            <article><span className="cents-metric-icon"><Shield size={20}/></span><div><b>С модерацией</b><small>Объявления проверяются</small></div></article>
          </section>

          <section className="cents-section-v2" id="how-it-works">
            <div className="cents-section-topline"><span>01 / ПРОСТОЙ СТАРТ</span><i/></div>
            <div className="cents-section-intro">
              <div><div className="cents-overline"><i/> ВСЁ НА СВОИХ МЕСТАХ</div><h2>Обмен без<br/><span>лишних шагов.</span></h2></div>
              <p>Всё необходимое собрано в одном пространстве. Выбирай направление, находи подходящее объявление и общайся с участниками.</p>
            </div>
            <div className="cents-steps">
              <article className="cents-step"><div className="cents-step-number">01</div><span className="cents-step-icon"><UserRound size={24}/></span><h3>Создай аккаунт</h3><p>Зарегистрируйся, чтобы пользоваться возможностями платформы.</p><ArrowLeftRight className="cents-step-arrow" size={20}/></article>
              <article className="cents-step"><div className="cents-step-number">02</div><span className="cents-step-icon"><Search size={24}/></span><h3>Выбери объявление</h3><p>Открой раздел «Продам» или «Куплю» и найди подходящий вариант.</p><ArrowLeftRight className="cents-step-arrow" size={20}/></article>
              <article className="cents-step"><div className="cents-step-number">03</div><span className="cents-step-icon"><MessageCircle size={24}/></span><h3>Свяжись с участником</h3><p>Обсуди условия сделки и детали напрямую через платформу.</p><ArrowLeftRight className="cents-step-arrow" size={20}/></article>
            </div>
          </section>

          <section className="cents-showcase" id="advantages">
            <div className="cents-showcase-visual">
              <div className="cents-showcase-orbit"/>
              <div className="cents-showcase-coin"><img src={`${import.meta.env.BASE_URL}100c-logo.webp`} alt="100 центов"/></div>
              <div className="cents-showcase-label"><span/> 100¢ЕНТОВ PLATFORM</div>
            </div>
            <div className="cents-showcase-copy">
              <div className="cents-overline"><i/> МЕНЬШЕ СЛОЖНОСТИ — БОЛЬШЕ ЯСНОСТИ</div>
              <h2>Всё важное.<br/><span>В одном месте.</span></h2>
              <p>Понятная структура помогает сосредоточиться на главном: объявлениях, личном кабинете и общении с поддержкой.</p>
              <div className="cents-benefit-list">
                <div><span><Store size={18}/></span><p><b>Маркетплейс объявлений</b><small>Отдельные разделы для покупки и продажи</small></p></div>
                <div><span><Wallet size={18}/></span><p><b>Личный кабинет</b><small>Управление аккаунтом и своими действиями</small></p></div>
                <div><span><Shield size={18}/></span><p><b>Поддержка и модерация</b><small>Помощь и контроль объявлений на платформе</small></p></div>
              </div>
              <button type="button" className="cents-text-link" onClick={() => openPublicAuth('signup')}>Присоединиться к 100¢ЕНТОВ <span>↗</span></button>
            </div>
          </section>

          <section className="cents-direction-section">
            <div className="cents-section-topline"><span>02 / ДВА НАПРАВЛЕНИЯ</span><i/></div>
            <div className="cents-section-intro"><div><div className="cents-overline"><i/> ВЫБИРАЙ СВОЁ</div><h2>Что ты<br/><span>ищешь сегодня?</span></h2></div><p>Начни с нужного раздела — всё остальное под рукой.</p></div>
            <div className="cents-direction-grid">
              <button type="button" className="cents-direction-card" onClick={() => openPublicAuth('signup')}><span className="cents-direction-symbol"><ArrowLeftRight size={30}/></span><span className="cents-direction-index">01 / SELL</span><b>Продать криптовалюту</b><small>Разместить объявление и найти покупателя</small><strong>Открыть раздел <span>↗</span></strong></button>
              <button type="button" className="cents-direction-card" onClick={() => openPublicAuth('signup')}><span className="cents-direction-symbol"><CreditCard size={30}/></span><span className="cents-direction-index">02 / BUY</span><b>Купить криптовалюту</b><small>Посмотреть предложения и выбрать продавца</small><strong>Открыть раздел <span>↗</span></strong></button>
            </div>
          </section>

          <section className="cents-trust-banner">
            <div className="cents-trust-emblem"><Shield size={28}/></div>
            <div><span>ПОДХОД 100¢ЕНТОВ</span><h2>Понятно с первого взгляда.</h2><p>Мы делаем пространство для небольших обменов простым и удобным.</p></div>
            <button type="button" onClick={() => setPublicInfoPage('faq')}>Узнать больше <span>↗</span></button>
          </section>

          <section className="cents-faq-section" id="questions">
            <div className="cents-section-topline"><span>03 / ЕСТЬ ВОПРОСЫ?</span><i/></div>
            <div className="cents-faq-layout"><div><div className="cents-overline"><i/> КОРОТКО О ГЛАВНОМ</div><h2>Хорошо,<br/><span>когда понятно.</span></h2><p>Ответы на самые частые вопросы о платформе.</p><button type="button" className="cents-text-link" onClick={() => setPublicInfoPage('faq')}>Все ответы FAQ <span>↗</span></button></div>
              <div className="cents-faq-cards"><article><b>С чего начать?</b><p>Создай аккаунт, чтобы открыть доступ к объявлениям и личному кабинету.</p></article><article><b>Какая минимальная сумма?</b><p>Платформа ориентирована на небольшие суммы — от эквивалента $1.</p></article><article><b>Где получить помощь?</b><p>После входа открой раздел «Поддержка» в меню платформы.</p></article></div>
            </div>
          </section>
          <section className="cents-final-cta"><div className="cents-final-glow"/><div><div className="cents-overline"><i/> ТВОЙ СЛЕДУЮЩИЙ ШАГ</div><h2>Начни с одного<br/><span>доллара.</span></h2><p>Создай аккаунт и познакомься с возможностями 100¢ЕНТОВ.</p></div><button type="button" onClick={() => openPublicAuth('signup')}>Создать аккаунт <ArrowLeftRight size={19}/></button></section>
          {notice && <div className="notice" role="status"><span>{notice}</span><button type="button" aria-label="Закрыть" onClick={() => setNotice('')}>×</button></div>}
        </>}
      </main>
      <footer className="public-footer cents-footer-v2">
        <div className="cents-footer-brand"><PublicCentLogo className="cents-footer-logo"/><div><b>100<span>¢</span>ЕНТОВ</b><small>МАЛЕНЬКИЕ СУММЫ. ПОНЯТНЫЙ ОБМЕН.</small></div></div>
        <p>Платформа объявлений для небольших обменов криптовалюты.</p>
        <nav className="public-footer-links" aria-label="Информация">
          <button type="button" onClick={() => setPublicFooterOpen(v => v === 'contacts' ? '' : 'contacts')}>Контакты</button>
          <button type="button" onClick={() => setPublicFooterOpen(v => v === 'support' ? '' : 'support')}>Служба поддержки</button>
          <button type="button" onClick={() => { setPublicInfoPage('terms'); setPublicFooterOpen(''); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Пользовательское соглашение</button>
          <button type="button" onClick={() => { setPublicInfoPage('faq'); setPublicFooterOpen(''); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>FAQ</button>
        </nav>
        {publicFooterOpen === 'contacts' && <div className="public-footer-detail"><b>Контакты</b><a href="mailto:support@vortexunit.com">support@vortexunit.com</a></div>}
        {publicFooterOpen === 'support' && <div className="public-footer-detail"><b>Служба поддержки</b><p>Форма обращения доступна после входа в аккаунт, в разделе «Поддержка».</p><button type="button" className="outline" onClick={() => { setPublicFooterOpen(''); openPublicAuth('login') }}>Войти в аккаунт</button></div>}
        <div className="public-footer-copy">© 2026 100¢ЕНТОВ <span>100¢ЕНТОВ · МАЛЕНЬКИЕ СУММЫ</span></div>
      </footer>
    </div>
    const publicAuthModal = publicAuthOpen ? createPortal(
      translateTree(<div className="public-auth-backdrop" role="presentation" onMouseDown={e => {
        if (e.target === e.currentTarget) { setPublicAuthOpen(false); setNotice('') }
      }}>
        <section className="panel auth-panel public-auth-panel" id="public-auth" role="dialog" aria-modal="true" aria-labelledby="public-auth-title">
          <div className="public-auth-heading">
            <h2 id="public-auth-title">{authMode === 'signup' ? 'Регистрация 100¢ЕНТОВ' : authMode === 'forgot' ? 'Восстановление пароля' : authMode === 'reset' ? 'Новый пароль' : 'Вход в аккаунт'}</h2>
            <button type="button" className="outline" onClick={() => { setPublicAuthOpen(false); setNotice('') }}>Закрыть</button>
          </div>
          
         {notice && <div className="notice" role="status"><span>{notice}</span><button type="button" aria-label="Закрыть" onClick={() => setNotice('')}>×</button></div>}
          {authMode === 'forgot' ? <form onSubmit={sendPasswordReset}>
            <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" /></label>
            <button type="submit" className="primary full" disabled={busy}>{busy ? 'Отправляем...' : 'Отправить ссылку'}</button>
            <button type="button" className="outline full" onClick={() => setAuthMode('login')}>Вернуться ко входу</button>
          </form> : authMode === 'reset' ? <form onSubmit={saveNewPassword}>
            <label>Новый пароль<div className="password-field"><input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} minLength="6" required autoComplete="new-password" /><button type="button" className="password-toggle" aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'} onClick={() => setShowPassword(v => !v)}><Eye size={18} /></button></div></label>
            <label>Повторите новый пароль<div className="password-field"><input type={showPassword ? 'text' : 'password'} value={passwordConfirm} onChange={e => setPasswordConfirm(e.target.value)} minLength="6" required autoComplete="new-password" /><button type="button" className="password-toggle" aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'} onClick={() => setShowPassword(v => !v)}><Eye size={18} /></button></div></label>
            <button type="submit" className="primary full" disabled={busy}>{busy ? 'Сохраняем...' : 'Сохранить новый пароль'}</button>
          </form> : <form onSubmit={authMode === 'signup' ? e => { e.preventDefault(); signUp() } : signIn}>
            {authMode === 'signup' && <label>Имя пользователя<input type="text" value={signupUsername} onChange={e => setSignupUsername(e.target.value)} minLength="2" maxLength="24" required autoComplete="nickname" placeholder="Придумайте уникальное имя" /></label>}
            <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" /></label>
            <label>Пароль<div className="password-field"><input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} minLength="6" required autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'} /><button type="button" className="password-toggle" aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'} onClick={() => setShowPassword(v => !v)}><Eye size={18} /></button></div></label>
            <button type="submit" className="primary full" disabled={busy}>{busy ? 'Подождите...' : authMode === 'signup' ? 'Зарегистрироваться' : 'Войти'}</button>
            {authMode === 'login' && <button type="button" className="outline full" disabled={busy} onClick={() => setAuthMode('forgot')}>Забыли пароль?</button>}
            <button type="button" className="outline full" disabled={busy} onClick={() => { setAuthMode(authMode === 'signup' ? 'login' : 'signup'); setNotice('') }}>{authMode === 'signup' ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрироваться'}</button>
          </form>}
        </section>
      </div>, language, translations),
      document.body
    ) : null
    return <>{translateTree(publicPage, language, translations)}{publicAuthModal}</>
  }

  return translateTree(page, language, translations)
}



function CommunityChat({ supabaseClient, user, isAdmin = false, language = 'ru' }) {
  const [messages, setMessages] = useState([])
  const [reports, setReports] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [announcementTitle, setAnnouncementTitle] = useState('')
  const [announcementBody, setAnnouncementBody] = useState('')
  const [adminSection, setAdminSection] = useState('reports')
  const [moderation, setModeration] = useState([])
  const [auditLog, setAuditLog] = useState([])
  const [reportsOpen, setReportsOpen] = useState(false)
  const [adminBusy, setAdminBusy] = useState('')
  const [profiles, setProfiles] = useState({})
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [reportingId, setReportingId] = useState('')
  const [deletingId, setDeletingId] = useState('')
  const [reportReason, setReportReason] = useState('')

  const words = {
    ru: { messageId:'ID сообщения',  adminTools:'Управление чатом', reports:'Жалобы участников', noReports:'Новых жалоб нет.', pin:'Закрепить', unpin:'Открепить', pinned:'Закреплено администрацией', resolve:'Закрыть жалобу', adminOnly:'Инструменты доступны только администрации.', title:'Обновления платформы VORTEX', sub:'Общайтесь, знакомьтесь и помогайте друг другу. Администрация тоже здесь.', rules:'Уважайте участников. Не публикуйте пароли, личные данные, ссылки на сомнительные проекты и спам.', placeholder:'Напишите сообщение...', send:'Отправить', loading:'Загружаем сообщения...', empty:'Пока сообщений нет. Начните разговор первым!', login:'Войдите в аккаунт, чтобы читать и отправлять сообщения.', admin:'АДМИНИСТРАЦИЯ', member:'Участник', report:'Пожаловаться', remove:'Удалить', reportTitle:'Пожаловаться на сообщение', reason:'Причина жалобы', submitReport:'Отправить жалобу', cancel:'Отмена', reported:'Жалоба отправлена администрации.', deleted:'Сообщение удалено.', failed:'Не удалось выполнить действие.', max:'Сообщение должно содержать от 1 до 1000 символов.', today:'Сегодня', yesterday:'Вчера', online:'Общение в реальном времени', safety:'Не передавайте в чате пароли, коды подтверждения и финансовые реквизиты.' },
    uk: { messageId:'ID повідомлення',  adminTools:'Керування чатом', reports:'Скарги учасників', noReports:'Нових скарг немає.', pin:'Закріпити', unpin:'Відкріпити', pinned:'Закріплено адміністрацією', resolve:'Закрити скаргу', adminOnly:'Інструменти доступні лише адміністрації.', title:'Загальний чат VORTEX', sub:'Спілкуйтеся, знайомтеся та допомагайте одне одному. Адміністрація також тут.', rules:'Поважайте учасників. Не публікуйте паролі, особисті дані, сумнівні посилання та спам.', placeholder:'Напишіть повідомлення...', send:'Надіслати', loading:'Завантажуємо повідомлення...', empty:'Повідомлень поки немає. Почніть розмову!', login:'Увійдіть в обліковий запис, щоб читати й надсилати повідомлення.', admin:'АДМІНІСТРАЦІЯ', member:'Учасник', report:'Поскаржитися', remove:'Видалити', reportTitle:'Поскаржитися на повідомлення', reason:'Причина скарги', submitReport:'Надіслати скаргу', cancel:'Скасувати', reported:'Скаргу надіслано адміністрації.', deleted:'Повідомлення видалено.', failed:'Не вдалося виконати дію.', max:'Повідомлення має містити від 1 до 1000 символів.', today:'Сьогодні', yesterday:'Учора', online:'Спілкування в реальному часі', safety:'Не передавайте в чаті паролі, коди підтвердження та фінансові реквізити.' },
    en: { messageId:'Message ID',  adminTools:'Chat management', reports:'Member reports', noReports:'No new reports.', pin:'Pin', unpin:'Unpin', pinned:'Pinned by moderators', resolve:'Resolve report', adminOnly:'These tools are available to administrators only.', title:'VORTEX Community Chat', sub:'Meet, talk and help each other. The VORTEX team is here too.', rules:'Be respectful. Do not post passwords, personal data, suspicious links or spam.', placeholder:'Write a message...', send:'Send', loading:'Loading messages...', empty:'No messages yet. Start the conversation!', login:'Sign in to read and send messages.', admin:'VORTEX TEAM', member:'Member', report:'Report', remove:'Delete', reportTitle:'Report message', reason:'Reason for report', submitReport:'Submit report', cancel:'Cancel', reported:'Your report was sent to the moderators.', deleted:'Message deleted.', failed:'The action could not be completed.', max:'A message must contain 1 to 1000 characters.', today:'Today', yesterday:'Yesterday', online:'Live community conversation', safety:'Never share passwords, verification codes or financial details in chat.' },
    de: { messageId:'Nachrichten-ID',  adminTools:'Chatverwaltung', reports:'Meldungen der Mitglieder', noReports:'Keine neuen Meldungen.', pin:'Anheften', unpin:'Lösen', pinned:'Von der Administration angeheftet', resolve:'Meldung schließen', adminOnly:'Diese Werkzeuge sind nur für Administratoren verfügbar.', title:'VORTEX Plattform-Updates', sub:'Lernen Sie andere kennen, tauschen Sie sich aus und helfen Sie einander. Das Team ist ebenfalls hier.', rules:'Behandeln Sie andere respektvoll. Keine Passwörter, persönlichen Daten, verdächtigen Links oder Spam.', placeholder:'Nachricht schreiben...', send:'Senden', loading:'Nachrichten werden geladen...', empty:'Noch keine Nachrichten. Beginnen Sie das Gespräch!', login:'Melden Sie sich an, um Nachrichten zu lesen und zu senden.', admin:'VORTEX-TEAM', member:'Mitglied', report:'Melden', remove:'Löschen', reportTitle:'Nachricht melden', reason:'Grund der Meldung', submitReport:'Meldung senden', cancel:'Abbrechen', reported:'Ihre Meldung wurde an die Moderation gesendet.', deleted:'Nachricht gelöscht.', failed:'Die Aktion konnte nicht ausgeführt werden.', max:'Eine Nachricht muss 1 bis 1000 Zeichen enthalten.', today:'Heute', yesterday:'Gestern', online:'Live-Unterhaltung der Community', safety:'Teilen Sie niemals Passwörter, Bestätigungscodes oder Finanzdaten im Chat.' },
    fr: { messageId:'ID du message',  adminTools:'Gestion du chat', reports:'Signalements des membres', noReports:'Aucun nouveau signalement.', pin:'Épingler', unpin:'Désépingler', pinned:'Épinglé par la modération', resolve:'Clore le signalement', adminOnly:'Ces outils sont réservés aux administrateurs.', title:'Actualités de la plateforme VORTEX', sub:'Faites connaissance, échangez et entraidez-vous. L’équipe VORTEX est également présente.', rules:'Respectez les autres. Ne publiez pas de mots de passe, données personnelles, liens suspects ou spam.', placeholder:'Écrire un message...', send:'Envoyer', loading:'Chargement des messages...', empty:'Aucun message pour le moment. Lancez la conversation !', login:'Connectez-vous pour lire et envoyer des messages.', admin:'ÉQUIPE VORTEX', member:'Membre', report:'Signaler', remove:'Supprimer', reportTitle:'Signaler un message', reason:'Motif du signalement', submitReport:'Envoyer le signalement', cancel:'Annuler', reported:'Votre signalement a été envoyé à la modération.', deleted:'Message supprimé.', failed:'Impossible d’effectuer cette action.', max:'Un message doit contenir entre 1 et 1000 caractères.', today:'Aujourd’hui', yesterday:'Hier', online:'Conversation communautaire en direct', safety:'Ne partagez jamais de mots de passe, codes de vérification ou coordonnées financières dans le chat.' }
  }
  const extraWords = { ru: {"officialAnnouncements":"Объявления администрации","announcements":"Объявления","moderation":"Модерация","audit":"Журнал действий","announcementTitle":"Заголовок объявления","announcementBody":"Текст объявления","publish":"Опубликовать","moderationReason":"Причина ограничения:","mute24":"Мут 24 ч.","ban7":"Блок 7 дн.","unrestrict":"Снять ограничение","noRestrictions":"Нет активных ограничений.","noAudit":"Записей пока нет."}, uk: {"officialAnnouncements":"Оголошення адміністрації","announcements":"Оголошення","moderation":"Модерація","audit":"Журнал дій","announcementTitle":"Заголовок оголошення","announcementBody":"Текст оголошення","publish":"Опублікувати","moderationReason":"Причина обмеження:","mute24":"Мут 24 год.","ban7":"Блок 7 дн.","unrestrict":"Зняти обмеження","noRestrictions":"Немає активних обмежень.","noAudit":"Записів поки немає."}, en: {"officialAnnouncements":"Official announcements","announcements":"Announcements","moderation":"Moderation","audit":"Activity log","announcementTitle":"Announcement title","announcementBody":"Announcement text","publish":"Publish","moderationReason":"Reason for restriction:","mute24":"Mute 24h","ban7":"Ban 7d","unrestrict":"Lift restriction","noRestrictions":"No active restrictions.","noAudit":"No activity recorded."}, de: {"officialAnnouncements":"Offizielle Ankündigungen","announcements":"Ankündigungen","moderation":"Moderation","audit":"Aktivitätsprotokoll","announcementTitle":"Titel der Ankündigung","announcementBody":"Ankündigungstext","publish":"Veröffentlichen","moderationReason":"Grund der Einschränkung:","mute24":"24 Std. stummschalten","ban7":"7 Tage sperren","unrestrict":"Sperre aufheben","noRestrictions":"Keine aktiven Einschränkungen.","noAudit":"Noch keine Aktivitäten."}, fr: {"officialAnnouncements":"Annonces officielles","announcements":"Annonces","moderation":"Modération","audit":"Journal des actions","announcementTitle":"Titre de l’annonce","announcementBody":"Texte de l’annonce","publish":"Publier","moderationReason":"Motif de la restriction :","mute24":"Muet 24 h","ban7":"Bannir 7 j","unrestrict":"Lever la restriction","noRestrictions":"Aucune restriction active.","noAudit":"Aucune activité enregistrée."} }[language] || {"officialAnnouncements":"Объявления администрации","announcements":"Объявления","moderation":"Модерация","audit":"Журнал действий","announcementTitle":"Заголовок объявления","announcementBody":"Текст объявления","publish":"Опубликовать","moderationReason":"Причина ограничения:","mute24":"Мут 24 ч.","ban7":"Блок 7 дн.","unrestrict":"Снять ограничение","noRestrictions":"Нет активных ограничений.","noAudit":"Записей пока нет."}
  const w = { ...(words[language] || words.ru), ...extraWords }

  async function loadMessages() {
    if (!user?.id) { setLoading(false); return }
    const { data, error: queryError } = await supabaseClient
      .from('community_chat_messages')
      .select('id, user_id, body, is_admin, pinned, created_at')
      .order('pinned', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(100)
    if (queryError) {
      setError(queryError.message || w.failed)
      setMessages([])
      setLoading(false)
      return
    }
    const rows = [...(data || []).filter(row => row.pinned).reverse(), ...(data || []).filter(row => !row.pinned).reverse()]
    const ids = [...new Set(rows.map(row => row.user_id))]
    let profileMap = {}
    if (ids.length) {
      const { data: profileRows } = await supabaseClient
        .from('user_profiles')
        .select('user_id, username, avatar_url')
        .in('user_id', ids)
      profileMap = Object.fromEntries((profileRows || []).map(profile => [profile.user_id, profile]))
    }
    setProfiles(profileMap)
    setMessages(rows)
    const { data: announcementRows } = await supabaseClient.from('community_chat_announcements').select('id, title, body, created_at').eq('active', true).order('created_at', { ascending: false }).limit(20)
    setAnnouncements(announcementRows || [])
    if (isAdmin) {
      const [rr, mr, ar] = await Promise.all([
        supabaseClient.from('community_chat_reports').select('id, message_id, reporter_id, reason, created_at').order('created_at', { ascending: false }).limit(100),
        supabaseClient.from('community_chat_moderation').select('id, user_id, muted_until, banned_until, reason').order('created_at', { ascending: false }).limit(100),
        supabaseClient.from('community_chat_moderation_log').select('id, action, target_user_id, details, created_at').order('created_at', { ascending: false }).limit(50)
      ])
      if (!rr.error) setReports(rr.data || [])
      setModeration(mr.data || [])
      setAuditLog(ar.data || [])
    } else { setReports([]); setModeration([]); setAuditLog([]) }
    setLoading(false)
  }

  useEffect(() => {
    let active = true
    setLoading(true)
    loadMessages()
    if (!user?.id) return () => { active = false }
    const channel = supabaseClient.channel('vortex-community-chat')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'community_chat_messages' }, async () => {
        if (active) await loadMessages()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'community_chat_reports' }, async () => {
        if (active && isAdmin) await loadMessages()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'community_chat_announcements' }, async () => {
        if (active) await loadMessages()
      })
      .subscribe()
    return () => {
      active = false
      supabaseClient.removeChannel(channel)
    }
  }, [user?.id, isAdmin])

  async function sendMessage(event) {
    event.preventDefault()
    const body = draft.trim()
    if (!body || sending || !user?.id) return
    if (body.length > 1000) { setError(w.max); return }
    setSending(true)
    setError('')
    const { error: insertError } = await supabaseClient
      .from('community_chat_messages')
      .insert({ user_id: user.id, body })
    if (insertError) {
      setError(insertError.message || w.failed)
    } else {
      setDraft('')
      await loadMessages()
    }
    setSending(false)
  }

  async function reportMessage(messageId) {
    if (!reportReason.trim()) { setError(w.reason); return }
    const { error: reportError } = await supabaseClient
      .from('community_chat_reports')
      .insert({ message_id: messageId, reporter_id: user.id, reason: reportReason.trim() })
    if (reportError) setError(reportError.code === '23505' ? (language === 'ru' ? 'Вы уже отправляли жалобу на это сообщение.' : 'You have already reported this message.') : reportError.message || w.failed)
    else { setError(w.reported); setReportingId(''); setReportReason('') }
  }

  async function deleteMessage(messageId) {
    if (!window.confirm(w.remove + '?')) return
    setDeletingId(messageId)
    const { error: deleteError } = await supabaseClient.from('community_chat_messages').delete().eq('id', messageId)
    if (deleteError) setError(deleteError.message || w.failed)
    else { setMessages(current => current.filter(item => item.id !== messageId)); setError(w.deleted) }
    setDeletingId('')
  }

  async function togglePinned(message) {
    if (!isAdmin) return
    setAdminBusy(message.id)
    const { error: updateError } = await supabaseClient
      .from('community_chat_messages')
      .update({ pinned: !message.pinned })
      .eq('id', message.id)
    if (updateError) setError(updateError.message || w.failed)
    else setMessages(current => current.map(item => item.id === message.id ? { ...item, pinned: !message.pinned } : item))
    setAdminBusy('')
  }


  async function publishAnnouncement(event) {
    event.preventDefault()
    if (!isAdmin || !announcementTitle.trim() || !announcementBody.trim()) return
    const { error: e } = await supabaseClient.from('community_chat_announcements').insert({ title: announcementTitle.trim(), body: announcementBody.trim(), created_by: user.id })
    if (e) setError(e.message || w.failed)
    else { setAnnouncementTitle(''); setAnnouncementBody(''); await loadMessages() }
  }

  async function removeAnnouncement(id) {
    if (!isAdmin) return
    const { error: e } = await supabaseClient.from('community_chat_announcements').update({ active: false }).eq('id', id)
    if (e) setError(e.message || w.failed)
    else setAnnouncements(items => items.filter(item => item.id !== id))
  }

  async function moderateUser(targetId, action) {
    if (!isAdmin || !targetId || targetId === user.id) return
    const reason = window.prompt(w.moderationReason)
    if (!reason || !reason.trim()) return
    const until = new Date(Date.now() + (action === 'mute' ? 86400000 : 604800000)).toISOString()
    const row = { user_id: targetId, reason: reason.trim(), created_by: user.id, muted_until: action === 'mute' ? until : null, banned_until: action === 'ban' ? until : null }
    const { error: e } = await supabaseClient.from('community_chat_moderation').upsert(row, { onConflict: 'user_id' })
    if (e) setError(e.message || w.failed)
    else {
      await supabaseClient.from('community_chat_moderation_log').insert({ action, target_user_id: targetId, actor_id: user.id, details: reason.trim() })
      await loadMessages()
    }
  }

  async function clearModeration(targetId) {
    if (!isAdmin) return
    const { error: e } = await supabaseClient.from('community_chat_moderation').delete().eq('user_id', targetId)
    if (e) setError(e.message || w.failed)
    else {
      await supabaseClient.from('community_chat_moderation_log').insert({ action: 'unrestrict', target_user_id: targetId, actor_id: user.id, details: 'Restriction lifted' })
      await loadMessages()
    }
  }

  async function resolveReport(reportId) {
    if (!isAdmin) return
    setAdminBusy(reportId)
    const { error: resolveError } = await supabaseClient
      .from('community_chat_reports')
      .delete()
      .eq('id', reportId)
    if (resolveError) setError(resolveError.message || w.failed)
    else setReports(current => current.filter(report => report.id !== reportId))
    setAdminBusy('')
  }

  function formatTime(value) {
    return new Date(value).toLocaleTimeString(({ru:'ru-RU',uk:'uk-UA',en:'en-GB',de:'de-DE',fr:'fr-FR'})[language] || 'ru-RU', { hour:'2-digit', minute:'2-digit' })
  }

  if (!user) return <section className="community-chat panel"><div className="community-chat-heading"><MessageCircle size={25}/><div><h2>{w.title}</h2><p>{w.login}</p></div></div></section>

  return <section className="community-chat">
    <div className="community-chat-hero">
      <div className="community-chat-icon"><MessageCircle size={25}/></div>
      <div className="community-chat-heading"><span className="eyebrow">100¢ЕНТОВ · COMMUNITY</span><h2>{w.title}</h2><p>{w.sub}</p></div>
      <span className="community-chat-live"><i/>{w.online}</span>
    </div>
    <div className="community-chat-notice"><Shield size={17}/><span>{w.rules} {w.safety}</span></div>
    {announcements.length > 0 && <section className="community-announcements"><h3>{w.officialAnnouncements}</h3>{announcements.map(item => <article key={item.id}><div><b>{item.title}</b><p>{item.body}</p><small>{new Date(item.created_at).toLocaleString()}</small></div>{isAdmin && <button type="button" className="outline" onClick={() => removeAnnouncement(item.id)}>{w.remove}</button>}</article>)}</section>}
    {isAdmin && <section className="community-admin-tools">
      <div className="community-admin-tools-head"><div><span className="eyebrow">100¢ЕНТОВ · ADMIN</span><h3>{w.adminTools}</h3></div></div>
      <div className="community-admin-tabs">
        <button type="button" onClick={() => setAdminSection('reports')}>{w.reports} ({reports.length})</button>
        <button type="button" onClick={() => setAdminSection('announcements')}>{w.announcements}</button>
        <button type="button" onClick={() => setAdminSection('moderation')}>{w.moderation}</button>
        <button type="button" onClick={() => setAdminSection('audit')}>{w.audit}</button>
      </div>
      {adminSection === 'reports' && <div className="community-admin-reports">{reports.length === 0 ? <p>{w.noReports}</p> : reports.map(report => <article key={report.id}><div><b>{report.reason}</b><small>{w.messageId}: {report.message_id}</small></div><button type="button" className="outline" disabled={adminBusy === report.id} onClick={() => resolveReport(report.id)}>{w.resolve}</button></article>)}</div>}
      {adminSection === 'announcements' && <form className="community-admin-announcement" onSubmit={publishAnnouncement}><input value={announcementTitle} onChange={e => setAnnouncementTitle(e.target.value)} maxLength={100} placeholder={w.announcementTitle} required/><textarea value={announcementBody} onChange={e => setAnnouncementBody(e.target.value)} maxLength={1000} rows={3} placeholder={w.announcementBody} required/><button className="primary" type="submit">{w.publish}</button></form>}
      {adminSection === 'moderation' && <div className="community-admin-reports">{moderation.length === 0 ? <p>{w.noRestrictions}</p> : moderation.map(item => <article key={item.id}><div><b>{item.user_id}</b><small>{item.reason}</small><small>{item.muted_until || item.banned_until}</small></div><button type="button" className="outline" onClick={() => clearModeration(item.user_id)}>{w.unrestrict}</button></article>)}</div>}
      {adminSection === 'audit' && <div className="community-admin-reports">{auditLog.length === 0 ? <p>{w.noAudit}</p> : auditLog.map(item => <article key={item.id}><div><b>{item.action}</b><small>{item.target_user_id || ''} · {item.details || ''}</small><small>{new Date(item.created_at).toLocaleString()}</small></div></article>)}</div>}
    </section>}
    <div className="community-chat-panel">
      <div className="community-chat-messages" aria-live="polite">
        {!loading && announcements.map(item => <article className="community-message community-official-message" key={`announcement-${item.id}`}>
          <div className="community-message-avatar">V</div>
          <div className="community-message-content">
            <div className="community-message-meta"><b>100¢ЕНТОВ</b><span className="community-admin-badge">{w.admin}</span><span className="community-pinned-badge"><Pin size={10}/>{w.pinned}</span><time>{formatTime(item.created_at)}</time></div>
            <p><strong>{item.title}</strong><br/>{item.body}</p>
          </div>
        </article>)}
        {loading ? <p className="community-chat-empty">{w.loading}</p>
          : messages.length === 0 && announcements.length === 0 ? <p className="community-chat-empty">{w.empty}</p>
          : messages.map(message => {
            const profile = profiles[message.user_id] || {}
            const own = message.user_id === user.id
            const adminMessage = message.is_admin === true
            const name = profile.username || (own ? user.user_metadata?.username : '') || w.member
            return <article className={`community-message ${own ? 'own' : ''}`} key={message.id}>
              <div className="community-message-avatar">{profile.avatar_url ? <img src={profile.avatar_url} alt=""/> : (name?.[0] || 'V').toUpperCase()}</div>
              <div className="community-message-content">
                <div className="community-message-meta"><b>{name}</b>{adminMessage && <span className="community-admin-badge">{w.admin}</span>}{message.pinned && <span className="community-pinned-badge"><Pin size={10}/>{w.pinned}</span>}<time>{formatTime(message.created_at)}</time></div>
                <p>{message.body}</p>
                <div className="community-message-actions">
                  {isAdmin && <button type="button" onClick={() => togglePinned(message)} disabled={adminBusy === message.id}>{message.pinned ? <PinOff size={13}/> : <Pin size={13}/>}{message.pinned ? w.unpin : w.pin}</button>}
                  {isAdmin && !own && <><button type="button" onClick={() => moderateUser(message.user_id, 'mute')}>{w.mute24}</button><button type="button" onClick={() => moderateUser(message.user_id, 'ban')}>{w.ban7}</button></>}
                  {(isAdmin || own) && <button type="button" onClick={() => deleteMessage(message.id)} disabled={deletingId === message.id}><Trash2 size={13}/>{w.remove}</button>}
                  {!own && <button type="button" onClick={() => { setReportingId(message.id); setReportReason('') }}><Flag size={13}/>{w.report}</button>}
                </div>
                {reportingId === message.id && <div className="community-report-form"><input value={reportReason} onChange={event => setReportReason(event.target.value)} maxLength={300} placeholder={w.reason}/><button type="button" className="outline" onClick={() => reportMessage(message.id)}>{w.submitReport}</button><button type="button" onClick={() => setReportingId('')}>{w.cancel}</button></div>}
              </div>
            </article>
          })}
      </div>
      {error && <p className="community-chat-feedback" role="status">{error}</p>}
      <form className="community-chat-composer" onSubmit={sendMessage}>
        <textarea value={draft} onChange={event => setDraft(event.target.value)} maxLength={1000} rows={2} placeholder={w.placeholder} aria-label={w.placeholder}/>
        <button type="submit" className="primary" disabled={sending || !draft.trim()}><Send size={17}/>{sending ? '…' : w.send}</button>
      </form>
      <div className="community-chat-footer">{w.safety}</div>
    </div>
  </section>
}

function SupportCenter({ userEmail = '', language = 'ru' }) {
  const [replyEmail, setReplyEmail] = useState(userEmail || '')
  const [topic, setTopic] = useState('Вопрос по аккаунту')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)
  const copy = {
    ru: {title:'Центр поддержки',sub:'Мы на связи и готовы помочь.',email:'Ваш email для ответа',topic:'Тема обращения',message:'Опишите, чем мы можем помочь',send:'Написать в поддержку',direct:'Или напишите нам напрямую',hint:'При отправке откроется почтовое приложение с уже подготовленным письмом.',success:'Почтовое приложение открыто. Завершите отправку письма.',topics:['Вопрос по аккаунту','Проблема с входом','Юниты и переводы','Маркетплейс','Сообщить об ошибке','Другое'],required:'Укажите email и сообщение.'},
    uk: {title:'Центр підтримки',sub:'Ми на зв’язку та готові допомогти.',email:'Ваш email для відповіді',topic:'Тема звернення',message:'Опишіть, чим ми можемо допомогти',send:'Написати до підтримки',direct:'Або напишіть нам напряму',hint:'Відкриється поштова програма з підготовленим листом.',success:'Поштову програму відкрито. Завершіть надсилання листа.',topics:['Питання щодо акаунта','Проблема зі входом','Юніти та перекази','Маркетплейс','Повідомити про помилку','Інше'],required:'Вкажіть email і повідомлення.'},
    en: {title:'Support Center',sub:'We are here and ready to help.',email:'Your reply email',topic:'Request topic',message:'Tell us how we can help',send:'Contact support',direct:'Or email us directly',hint:'Your email app will open with a prepared message.',success:'Email app opened. Please finish sending your message.',topics:['Account question','Login problem','Units and transfers','Marketplace','Report a bug','Other'],required:'Enter your email and message.'},
    de: {title:'Support-Center',sub:'Wir sind für Sie da und helfen gerne.',email:'Ihre Antwort-E-Mail',topic:'Thema der Anfrage',message:'Wie können wir Ihnen helfen?',send:'Support kontaktieren',direct:'Oder schreiben Sie uns direkt',hint:'Ihre E-Mail-App öffnet sich mit einer vorbereiteten Nachricht.',success:'E-Mail-App geöffnet. Bitte senden Sie die Nachricht ab.',topics:['Frage zum Konto','Anmeldeproblem','Units und Übertragungen','Marktplatz','Fehler melden','Sonstiges'],required:'E-Mail und Nachricht eingeben.'},
    fr: {title:'Centre d’assistance',sub:'Nous sommes là pour vous aider.',email:'Votre adresse e-mail',topic:'Sujet de la demande',message:'Comment pouvons-nous vous aider ?',send:'Contacter le support',direct:'Ou écrivez-nous directement',hint:'Votre application e-mail s’ouvrira avec un message préparé.',success:'Application e-mail ouverte. Veuillez envoyer le message.',topics:['Question sur le compte','Problème de connexion','Units et transferts','Marketplace','Signaler un bug','Autre'],required:'Saisissez votre e-mail et votre message.'}
  }
  const c = copy[language] || copy.ru
  function submit(e) {
    e.preventDefault()
    if (!replyEmail.trim() || !message.trim()) { window.alert(c.required); return }
    const subject = '[100¢ЕНТОВ] ' + topic
    const body = 'Email для ответа: ' + replyEmail.trim() + '\\n\\n' + message.trim()
    window.location.href = 'mailto:support@vortexunit.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
    setSent(true)
  }
  return <section className="support-center">
    <div className="support-heading"><div className="support-mark"><Mail size={25} /></div><div><div className="eyebrow">100¢ЕНТОВ · CARE</div><h2>{c.title}</h2><p>{c.sub}</p></div></div>
    <form className="support-form" onSubmit={submit}>
      <label>{c.email}<input type="email" value={replyEmail} onChange={e=>setReplyEmail(e.target.value)} placeholder="name@example.com" required /></label>
      <label>{c.topic}<select value={topic} onChange={e=>setTopic(e.target.value)}>{c.topics.map(x=><option key={x}>{x}</option>)}</select></label>
      <label>{c.message}<textarea value={message} onChange={e=>setMessage(e.target.value)} rows="6" required placeholder="..." /></label>
      <button className="primary full" type="submit"><Mail size={17}/>{c.send}</button>
      {sent && <p className="support-success">{c.success}</p>}
    </form>
    <div className="support-direct"><span>{c.direct}</span><a href="mailto:support@vortexunit.com">support@vortexunit.com</a></div>
    <p className="support-hint">{c.hint}</p>
  </section>
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  return Uint8Array.from(rawData, character => character.charCodeAt(0))
}

function translateTree(node, language, translations) {
  if (node == null || typeof node === 'boolean') return node
  if (typeof node === 'string') {
    const trimmed = node.trim()
    const dictionary = translations[language] || {}
    const translated = dictionary[trimmed]
    if (translated) return node.replace(trimmed, translated)
    return Object.keys(dictionary).sort((a, b) => b.length - a.length).reduce((result, key) => result.includes(key) ? result.replaceAll(key, dictionary[key]) : result, node)
  }
  if (Array.isArray(node)) return node.map(child => translateTree(child, language, translations))
  if (!React.isValidElement(node)) return node
  const props = { ...node.props }
  for (const key of ['placeholder', 'aria-label', 'title', 'label', 'desc']) {
    if (typeof props[key] === 'string') props[key] = translateTree(props[key], language, translations)
  }
  if (props.children !== undefined) props.children = translateTree(props.children, language, translations)
  return React.cloneElement(node, props)
}

function Stat({ label, value, icon }) {
  return <div className="stat">
    <div className="stat-icon">{icon}</div>
    <div><span>{label}</span><b>{value}</b></div>
  </div>
}

function Quick({ icon, title, desc, click, className = '' }) {
  return <button type="button" className={`quick ${className}`} onClick={click}>
    <div className="quick-icon">{icon}</div>
    <div><b>{title}</b><span>{desc}</span></div>
    <span className="arrow">↗</span>
  </button>
}

createRoot(document.getElementById('root')).render(<App />)
              
