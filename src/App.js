import React, { useState } from 'react';
import './App.css';

// ==========================================
// 0. ЭКРАН АВТОРИЗАЦИИ / РЕГИСТРАЦИИ
// ==========================================
const AuthScreen = ({ onLogin }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [formData, setFormData] = useState({ username: '', password: '', role: 'User' });
  const [error, setError] = useState('');

  const [users, setUsers] = useState([
    { username: 'admin', password: 'admin', role: 'Admin' },
    { username: 'user', password: 'user', role: 'User' }
  ]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!formData.username || !formData.password) {
      setError('Заполните все поля');
      return;
    }

    if (isLoginMode) {
      const user = users.find(
        u => u.username === formData.username && u.password === formData.password
      );
      if (user) {
        onLogin(user.username, user.role);
      } else {
        setError('Неверный логин или пароль');
      }
    } else {
      if (users.find(u => u.username === formData.username)) {
        setError('Пользователь с таким именем уже существует');
        return;
      }
      const newUser = { username: formData.username, password: formData.password, role: formData.role };
      setUsers([...users, newUser]);
      onLogin(newUser.username, newUser.role);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1>🛒 ReactShop</h1>
        <h2>{isLoginMode ? 'Вход в систему' : 'Регистрация'}</h2>
        
        {error && <div className="error-msg">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <input 
            type="text" 
            placeholder="Логин" 
            value={formData.username}
            onChange={e => setFormData({...formData, username: e.target.value})}
          />
          <input 
            type="password" 
            placeholder="Пароль" 
            value={formData.password}
            onChange={e => setFormData({...formData, password: e.target.value})}
          />
          
          {!isLoginMode && (
            <select 
              value={formData.role} 
              onChange={e => setFormData({...formData, role: e.target.value})}
            >
              <option value="User">Я покупатель</option>
              <option value="Admin">Я администратор</option>
            </select>
          )}

          <button type="submit" className="btn-primary w-100">
            {isLoginMode ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>

        <p className="auth-toggle">
          {isLoginMode ? 'Нет аккаунта? ' : 'Уже есть аккаунт? '}
          <span onClick={() => { setIsLoginMode(!isLoginMode); setError(''); }}>
            {isLoginMode ? 'Зарегистрироваться' : 'Войти'}
          </span>
        </p>
        
        <div className="demo-hint">
          <small>Тестовые аккаунты: admin/admin, user/user</small>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 1. ХЕДЕР
// ==========================================
const Header = ({ balance, username, userRole, onLogout }) => (
  <header className="header">
    <div className="logo">🛒 ReactShop CRM</div>
    <div className="header-info">
      <span className="balance-badge">Баланс: {balance.toLocaleString()} ₽</span>
      <div className="user-profile">
        <span>👤 {username || 'Гость'} ({userRole === 'Admin' ? 'Админ' : 'Покупатель'})</span>
        {username && <button className="btn-text" onClick={onLogout}>Выйти</button>}
      </div>
    </div>
  </header>
);

// ==========================================
// 2. ВИТРИНА
// ==========================================
const Storefront = ({ products, onAddToCart, searchTerm, setSearchTerm }) => {
  const filtered = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="storefront">
      <div className="search-bar">
        <input 
          type="text" 
          placeholder="🔍 Поиск товаров..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      
      <div className="product-grid">
        {filtered.length === 0 ? (
          <p className="empty-msg">Товары не найдены</p>
        ) : (
          filtered.map(product => (
            <div key={product.id} className="product-card">
              <div className="product-image">{product.emoji || '📦'}</div>
              <h3>{product.name}</h3>
              <p className="price">{product.price.toLocaleString()} ₽</p>
              <button className="btn-primary" onClick={() => onAddToCart(product)}>
                В корзину
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// ==========================================
// 3. ПАНЕЛЬ УПРАВЛЕНИЯ
// ==========================================
const ControlPanel = ({ 
  isLoggedIn, userRole, balance, onDeposit, products, onAddProduct, salesTotal, cart, onCheckout, onLoginClick 
}) => {
  const [depositAmount, setDepositAmount] = useState('');
  const [newProduct, setNewProduct] = useState({ name: '', price: '', emoji: '📦' });
  
  const cartTotal = cart.reduce((sum, item) => sum + item.price, 0);

  const handleDeposit = () => {
    const val = Number(depositAmount);
    if (val > 0) {
      onDeposit(val);
      setDepositAmount('');
    } else {
      alert("Введите корректную сумму");
    }
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (newProduct.name && newProduct.price) {
      onAddProduct({ 
        id: Date.now(), 
        name: newProduct.name, 
        price: Number(newProduct.price),
        emoji: newProduct.emoji
      });
      setNewProduct({ name: '', price: '', emoji: '📦' });
    }
  };

  return (
    <aside className="control-panel">
      
      {/* Блок Аккаунта / Входа */}
      <div className="panel-card">
        <h3>🔑 Аккаунт</h3>
        {!isLoggedIn ? (
          <button className="btn-primary w-100" onClick={onLoginClick}>Войти в систему</button>
        ) : (
          <p>Вы вошли как <strong>{userRole === 'Admin' ? 'Администратор' : 'Покупатель'}</strong></p>
        )}
      </div>

      {/* Блок Биллинга */}
      <div className="panel-card">
        <h3>💳 Billing System</h3>
        <p className="balance-large">{balance.toLocaleString()} ₽</p>
        <div className="input-row">
          <input 
            type="number" 
            placeholder="Сумма" 
            value={depositAmount} 
            onChange={(e) => setDepositAmount(e.target.value)} 
          />
          <button className="btn-success" onClick={handleDeposit}>Пополнить</button>
        </div>
      </div>

      {/* Корзина */}
      <div className="panel-card">
        <h3>🛒 Корзина</h3>
        {cart.length === 0 ? (
          <p className="empty-msg">Пусто</p>
        ) : (
          <>
            <ul className="cart-list">
              {cart.map((item, i) => <li key={i}>{item.name} <span>{item.price} ₽</span></li>)}
            </ul>
            <div className="cart-total">
              <strong>Итого: {cartTotal.toLocaleString()} ₽</strong>
              <button 
                className="btn-primary w-100" 
                disabled={cartTotal > balance}
                onClick={() => onCheckout(cartTotal)}
              >
                {cartTotal > balance ? "Мало средств" : "Оплатить"}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Админ панель: ПОКАЗЫВАЕТСЯ ТОЛЬКО ЕСЛИ ВОШЕЛ АДМИН */}
      {isLoggedIn && userRole === 'Admin' && (
        <div className="panel-card admin-card">
          <h3>⚙️ Добавить товар</h3>
          <form onSubmit={handleAddProduct} className="admin-form">
            <div className="input-row">
              <input 
                type="text" 
                placeholder="Эмодзи (📦)" 
                value={newProduct.emoji}
                onChange={e => setNewProduct({...newProduct, emoji: e.target.value})}
                style={{width: '80px'}}
              />
              <input 
                type="text" 
                placeholder="Название" 
                value={newProduct.name}
                onChange={e => setNewProduct({...newProduct, name: e.target.value})}
              />
            </div>
            <input 
              type="number" 
              placeholder="Цена (₽)" 
              value={newProduct.price}
              onChange={e => setNewProduct({...newProduct, price: e.target.value})}
            />
            <button type="submit" className="btn-primary w-100">Добавить на витрину</button>
          </form>
        </div>
      )}

      {/* Аналитика */}
      <div className="panel-card">
        <h3>📈 Аналитика</h3>
        <p>Выручка: <strong>{salesTotal.toLocaleString()} ₽</strong></p>
        <p>Товаров на витрине: {products.length}</p>
      </div>

    </aside>
  );
};

// ==========================================
// ГЛАВНЫЙ КОМПОНЕНТ
// ==========================================
function App() {
  // СТРОГО false при запуске, чтобы всегда показывалось окно входа
  const [isLoggedIn, setIsLoggedIn] = useState(false); 
  const [username, setUsername] = useState('');
  const [userRole, setUserRole] = useState('User');

  const [balance, setBalance] = useState(15000);
  const [products, setProducts] = useState([
    { id: 1, name: 'Игровой Ноутбук', price: 85000, emoji: '💻' },
    { id: 2, name: 'Беспроводная Мышь', price: 2500, emoji: '🖱️' },
    { id: 3, name: 'Механическая Клавиатура', price: 6500, emoji: '⌨️' },
    { id: 4, name: 'Монитор 27"', price: 32000, emoji: '🖥️' },
    { id: 5, name: 'Смартфон', price: 45000, emoji: '📱' },
    { id: 6, name: 'Наушники', price: 8000, emoji: '🎧' },
    { id: 7, name: 'Умные часы', price: 12000, emoji: '⌚' },
    { id: 8, name: 'Веб-камера', price: 4500, emoji: '📷' },
    { id: 9, name: 'Внешний SSD 1TB', price: 9500, emoji: '💾' },
    { id: 10, name: 'Микрофон', price: 7000, emoji: '🎤' },
    { id: 11, name: 'Геймпад', price: 5500, emoji: '🎮' },
    { id: 12, name: 'Принтер', price: 15000, emoji: '🖨️' },
    { id: 13, name: 'Кресло геймера', price: 25000, emoji: '💺' },
    { id: 14, name: 'Колонки', price: 6000, emoji: '🔊' },
    { id: 15, name: 'Флешка 128GB', price: 1500, emoji: '📀' }
  ]);
  
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [salesTotal, setSalesTotal] = useState(0);

  const handleLogin = (name, role) => {
    setUsername(name);
    setUserRole(role);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername('');
    setUserRole('User');
    setCart([]);
  };

  const handleAddToCart = (product) => setCart([...cart, product]);
  const handleAddProduct = (newProduct) => setProducts([...products, newProduct]);
  const handleDeposit = (amount) => setBalance(prev => prev + amount);
  
  const handleCheckout = (total) => {
    if (total <= balance) {
      setBalance(prev => prev - total);
      setSalesTotal(prev => prev + total);
      setCart([]);
      alert(`Успешно оплачено: ${total} ₽`);
    }
  };

  // Если не авторизован — принудительно показываем экран входа
  if (!isLoggedIn) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  return (
    <div className="app-wrapper">
      <Header 
        balance={balance} 
        username={username}
        userRole={userRole} 
        onLogout={handleLogout} 
      />
      
      <main className="layout">
        <Storefront 
          products={products} 
          onAddToCart={handleAddToCart} 
          searchTerm={searchTerm} 
          setSearchTerm={setSearchTerm} 
        />
        
        <ControlPanel 
          isLoggedIn={isLoggedIn}
          userRole={userRole}
          balance={balance}
          onDeposit={handleDeposit}
          products={products}
          onAddProduct={handleAddProduct}
          salesTotal={salesTotal}
          cart={cart}
          onCheckout={handleCheckout}
          onLoginClick={() => setIsLoggedIn(false)} // Если нажмет "Войти" в панели, его выкинет на форму
        />
      </main>
    </div>
  );
}

export default App;