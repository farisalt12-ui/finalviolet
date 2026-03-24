const AUTH_URL=(window.VIOLETBOT_AUTH_URL||window.AUTH_URL||'').trim();
const STORAGE_KEY='violetbot_auth';
const authOverlay=document.getElementById('authOverlay');
const authForm=document.getElementById('authForm');
const authUsername=document.getElementById('authUsername');
const authPassword=document.getElementById('authPassword');
const authMessage=document.getElementById('authMessage');
const authSubmit=document.getElementById('authSubmit');
function getAuthSession(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||'null')}catch{return null}}
function setAuthSession(data){localStorage.setItem(STORAGE_KEY,JSON.stringify(data))}
function clearAuthSession(){localStorage.removeItem(STORAGE_KEY)}
function openSiteAfterAuth(){document.body.classList.add('is-authenticated');if(authOverlay)authOverlay.setAttribute('hidden','hidden')}
function logout(){clearAuthSession();window.location.reload()}
window.logout=logout;
function humanizeAuthError(text){const t=String(text||'').trim().toLowerCase();if(t==='id_empty')return'Username is empty.';if(t==='wrong_creds')return'Wrong username or password.';if(t==='unknown_err')return'Unknown error from auth server.';if(t==='invalid_response')return'Login server returned invalid data.';if(t==='proxy_failed')return'Could not reach login server.';if(t==='missing_credentials')return'Missing username or password.';return'Login failed.'}
async function performLogin(username,password){
  if(!AUTH_URL) throw new Error('Missing auth URL.');
  let res;
  try{
    res=await fetch(AUTH_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username,password})});
  }catch(_err){
    throw new Error('Could not reach login server.');
  }
  let data;
  try{data=await res.json()}catch(_err){throw new Error('Login server returned invalid data.')}
  if(!res.ok||!(data.ok||data.success)) throw new Error(humanizeAuthError(data.error||res.status));
  return {username,token:data.id||data.bdoid||'ok'};
}
async function initAuthGate(initCallback){
  const session=getAuthSession();
  if(session&&session.username&&session.token){openSiteAfterAuth();return true}
  if(authForm){authForm.addEventListener('submit',async(e)=>{e.preventDefault();authMessage.textContent='';authSubmit.disabled=true;authSubmit.textContent='Checking...';try{const result=await performLogin(authUsername.value.trim(),authPassword.value);setAuthSession(result);openSiteAfterAuth();if(initCallback) await initCallback();}catch(err){authMessage.textContent=err.message||'Login failed.'}finally{authSubmit.disabled=false;authSubmit.textContent='Login'}})}
  return false
}

