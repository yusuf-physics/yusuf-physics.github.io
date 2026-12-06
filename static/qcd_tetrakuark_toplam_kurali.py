"""
Skaler [cq][c̄q̄] tetrakuark için QCD Borel toplam kuralı (lider mertebe).
Spektral yoğunluk: diquark ve antidiquark döngülerinin faz uzayı evrişimi.
Birimler: GeV.
"""
import numpy as np
from numpy.polynomial.legendre import leggauss

# ---------------- 1. Girdi parametreleri ----------------
PI   = np.pi
MC   = 1.27            # m_c(m_c), MS-bar [GeV]
QQ   = -(0.24)**3      # <q̄q> [GeV^3]
NC   = 12.0            # renk faktörü: eps*eps*eps*eps daralması
NGL  = 120             # Gauss–Legendre nokta sayısı

XG, WG = leggauss(NGL)

def gl(a, b):
    """[a,b] aralığı için Gauss–Legendre düğümleri ve ağırlıkları."""
    return 0.5*(b - a)*XG + 0.5*(b + a), 0.5*(b - a)*WG

def kallen(a, b, c):
    """Källén üçgen fonksiyonu λ(a,b,c)."""
    return a*a + b*b + c*c - 2*a*b - 2*a*c - 2*b*c

# ---------------- 2. Diquark döngüsünün spektral yoğunluğu ----------------
def a_pert(s1, m=MC):
    """Diquark döngüsünün Dirac kısmı (= pseudoskaler mezon / 3)."""
    return (s1 - m**2)**2 / (8*PI**2*s1)

# ---------------- 3. Tetrakuark spektral yoğunluğu ----------------
def rho0(s, m=MC):
    """Boyut 0: pert ⊗ pert, çift integral. s1=t1^2, s2=t2^2 değişkenleri."""
    rs = np.sqrt(s)
    if rs <= 2*m:
        return 0.0
    t1, w1 = gl(m, rs - m)
    tot = 0.0
    for ti, wi in zip(t1, w1):
        s1 = ti**2
        t2, w2 = gl(m, rs - ti)
        s2 = t2**2
        lam = np.sqrt(np.clip(kallen(s, s1, s2), 0, None))
        tot += wi*2*ti*np.sum(w2*2*t2*a_pert(s1, m)*a_pert(s2, m)*lam)
    return NC*tot/(16*PI**2*s)

def rho3(s, m=MC, qq=QQ):
    """Boyut 3: 2 × pert ⊗ <q̄q>."""
    rs = np.sqrt(s)
    if rs <= 2*m:
        return 0.0
    t2, w2 = gl(m, rs - m)
    s2 = t2**2
    lam = np.sqrt(np.clip(kallen(s, m**2, s2), 0, None))
    return -m*qq/(2*PI**2*s)*np.sum(w2*2*t2*a_pert(s2, m)*lam)

def rho6(s, m=MC, qq=QQ):
    """Boyut 6: <q̄q> ⊗ <q̄q>, kapalı biçim."""
    if s <= 4*m**2:
        return 0.0
    return m**2*qq**2/(12*PI**2)*np.sqrt(1 - 4*m**2/s)

# ---------------- 4. Borel dönüşümü ----------------
def borel_parts(M2, s0, m=MC, qq=QQ, k=0):
    """∫_{4m^2}^{s0} s^k ρ_d(s) e^{-s/M2} ds, d = 0, 3, 6 için ayrı ayrı."""
    s, w = gl(4*m**2, s0)
    R = np.array([[rho0(si, m), rho3(si, m, qq), rho6(si, m, qq)] for si in s])
    weight = w*np.exp(-s/M2)*s**k
    return weight @ R

def sum_rule(M2, s0, m=MC, qq=QQ, s_inf=60.0):
    P  = borel_parts(M2, s0, m, qq)
    P1 = borel_parts(M2, s0, m, qq, k=1)
    Pi = borel_parts(M2, s_inf, m, qq)
    mX   = np.sqrt(P1.sum()/P.sum())
    lamX = np.sqrt(P.sum()*np.exp(mX**2/M2))
    PC   = P.sum()/Pi.sum()
    frac = P/P.sum()
    return mX, lamX, PC, frac

# ---------------- 5. Borel penceresi ----------------
def window(s0, m=MC, qq=QQ, M2grid=np.arange(2.0, 4.01, 0.1), pc_min=0.5, d6_max=0.15):
    rows = []
    for M2 in M2grid:
        mX, lamX, PC, frac = sum_rule(M2, s0, m, qq)
        if PC >= pc_min and frac[2] <= d6_max:
            rows.append((M2, mX, lamX))
    return np.array(rows)

if __name__ == "__main__":
    # Doğrulama: kütlesiz sınırda ρ0 = s^4 / (61440 π^6)
    s_test = 10.0
    print("Kütlesiz sınır:", rho0(s_test, m=1e-6)/s_test**4, " beklenen:", 1/(61440*PI**6))

    for rs0 in (4.4, 4.5, 4.6):
        w = window(rs0**2)
        print(f"√s0 = {rs0} GeV: pencere M² = [{w[0,0]:.1f}, {w[-1,0]:.1f}] GeV², "
              f"m_X = {w[:,1].mean():.3f} GeV, λ_X = {w[:,2].mean():.4f} GeV^5")
