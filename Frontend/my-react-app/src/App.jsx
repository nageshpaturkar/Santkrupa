import React, { useState, useEffect } from "react";
import { useAuth } from "./context/AuthContext";
import { api } from "./services/api";
import { 
  Printer, 
  ShoppingBag, 
  User as UserIcon, 
  LogOut, 
  Plus, 
  Trash, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  FileText,
  X,
  Package,
  Layers,
  MapPin
} from "lucide-react";

function App() {
  const { user, logout, login, register, isAdmin, isAuthenticated, error: authError, clearError } = useAuth();
  
  // Navigation & view states
  const [currentView, setCurrentView] = useState("catalog"); // catalog, login, register, my-orders, admin-panel
  const [alert, setAlert] = useState(null); // { type: 'success'|'danger', message: '' }
  
  // Catalog & Products state
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  
  // Orders states
  const [myOrders, setMyOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Form states
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [registerForm, setRegisterForm] = useState({ username: "", email: "", password: "", role: "CUSTOMER" });
  
  // Product Order form modal state
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [orderQuantity, setOrderQuantity] = useState(100);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [designFileUrl, setDesignFileUrl] = useState("");

  // Admin New Product form state
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    pricePerUnit: "",
    imageUrl: "",
    category: "Visiting Cards"
  });

  // Load products on component mount
  useEffect(() => {
    fetchProducts();
  }, []);

  // Fetch orders when navigating to dashboard views
  useEffect(() => {
    if (isAuthenticated) {
      if (currentView === "my-orders") {
        fetchMyOrders();
      } else if (currentView === "admin-panel") {
        fetchAdminData();
      }
    }
  }, [currentView, isAuthenticated]);

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert(null), 5000);
  };

  const fetchProducts = async () => {
    setProductsLoading(true);
    try {
      const data = await api.products.getAll();
      setProducts(data || []);
    } catch (err) {
      showAlert("danger", "Failed to load products: " + err.message);
    } finally {
      setProductsLoading(false);
    }
  };

  const fetchMyOrders = async () => {
    setOrdersLoading(true);
    try {
      const data = await api.orders.getMyOrders();
      setMyOrders(data || []);
    } catch (err) {
      showAlert("danger", "Failed to load orders: " + err.message);
    } finally {
      setOrdersLoading(false);
    }
  };

  const fetchAdminData = async () => {
    setOrdersLoading(true);
    try {
      const orders = await api.orders.getAllOrders();
      setAllOrders(orders || []);
      const prod = await api.products.getAll();
      setProducts(prod || []);
    } catch (err) {
      showAlert("danger", "Failed to load admin dashboard: " + err.message);
    } finally {
      setOrdersLoading(false);
    }
  };

  // Auth Handlers
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(loginForm.username, loginForm.password);
      showAlert("success", "Logged in successfully!");
      setCurrentView("catalog");
      setLoginForm({ username: "", password: "" });
    } catch (err) {
      // Handled by AuthContext error state
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(
        registerForm.username,
        registerForm.email,
        registerForm.password,
        registerForm.role
      );
      showAlert("success", "Registration successful!");
      setCurrentView("catalog");
      setRegisterForm({ username: "", email: "", password: "", role: "CUSTOMER" });
    } catch (err) {
      // Handled by AuthContext error
    }
  };

  const handleLogout = () => {
    logout();
    showAlert("success", "Logged out successfully!");
    setCurrentView("catalog");
  };

  // Order Placement Handler
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showAlert("danger", "Please login to place an order");
      setCurrentView("login");
      setSelectedProduct(null);
      return;
    }
    
    try {
      const orderPayload = {
        productId: selectedProduct.id,
        quantity: parseInt(orderQuantity),
        deliveryAddress: deliveryAddress,
        designFileUrl: designFileUrl || "Standard Design template chosen"
      };
      
      await api.orders.place(orderPayload);
      showAlert("success", `Successfully placed order for ${selectedProduct.name}!`);
      setSelectedProduct(null);
      setOrderQuantity(100);
      setDeliveryAddress("");
      setDesignFileUrl("");
      setCurrentView("my-orders");
    } catch (err) {
      showAlert("danger", "Failed to place order: " + err.message);
    }
  };

  // Admin Catalog Creation Handler
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newProduct,
        pricePerUnit: parseFloat(newProduct.pricePerUnit)
      };
      await api.products.create(payload);
      showAlert("success", "New product added to catalog successfully!");
      setNewProduct({
        name: "",
        description: "",
        pricePerUnit: "",
        imageUrl: "",
        category: "Visiting Cards"
      });
      fetchAdminData();
    } catch (err) {
      showAlert("danger", "Failed to create product: " + err.message);
    }
  };

  // Admin Catalog Deletion Handler
  const handleDeleteProduct = async (id) => {
    if (window.confirm("Are you sure you want to remove this product from the catalog?")) {
      try {
        await api.products.delete(id);
        showAlert("success", "Product removed successfully!");
        fetchAdminData();
      } catch (err) {
        showAlert("danger", "Failed to delete product: " + err.message);
      }
    }
  };

  // Admin Order Status Update Handler
  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await api.orders.updateStatus(orderId, newStatus);
      showAlert("success", "Order status updated successfully!");
      fetchAdminData();
    } catch (err) {
      showAlert("danger", "Failed to update status: " + err.message);
    }
  };

  return (
    <div className="app-container">
      {/* Navbar Header */}
      <header className="navbar glass">
        <div className="logo" onClick={() => setCurrentView("catalog")}>
          <Printer size={28} color="#6366f1" />
          <span>Santkrupa Press</span>
        </div>
        
        <nav className="nav-links">
          <span 
            className={`nav-item ${currentView === "catalog" ? "active" : ""}`}
            onClick={() => { setCurrentView("catalog"); clearError(); }}
          >
            Catalog
          </span>
          
          {isAuthenticated && !isAdmin && (
            <span 
              className={`nav-item ${currentView === "my-orders" ? "active" : ""}`}
              onClick={() => { setCurrentView("my-orders"); clearError(); }}
            >
              My Orders
            </span>
          )}

          {isAuthenticated && isAdmin && (
            <span 
              className={`nav-item ${currentView === "admin-panel" ? "active" : ""}`}
              onClick={() => { setCurrentView("admin-panel"); clearError(); }}
            >
              Admin Dashboard
            </span>
          )}

          {isAuthenticated ? (
            <>
              <div className="user-badge">
                <UserIcon size={14} />
                <span>{user.username} ({user.role === 'ROLE_ADMIN' ? 'Admin' : 'Customer'})</span>
              </div>
              <button className="btn btn-secondary" onClick={handleLogout}>
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <button 
                className={`btn btn-secondary ${currentView === "login" ? "active" : ""}`}
                onClick={() => { setCurrentView("login"); clearError(); }}
              >
                Sign In
              </button>
              <button 
                className="btn btn-primary"
                onClick={() => { setCurrentView("register"); clearError(); }}
              >
                Sign Up
              </button>
            </>
          )}
        </nav>
      </header>

      {/* Main Page Area */}
      <main className="main-content">
        {/* Alerts and Toast Handling */}
        {alert && (
          <div className={`alert alert-${alert.type} glass`}>
            {alert.type === "success" ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            <span>{alert.message}</span>
          </div>
        )}

        {authError && (
          <div className="alert alert-danger glass">
            <AlertCircle size={18} />
            <span>{authError}</span>
          </div>
        )}

        {/* View Router */}
        {currentView === "catalog" && (
          <section>
            <h1 className="section-title">Santkrupa Printing Press</h1>
            <p className="section-subtitle">Premium custom printing solutions for your business banners, corporate cards, pamphlets, and wedding invitations.</p>
            
            {productsLoading ? (
              <div className="empty-state glass">Loading printing product catalog...</div>
            ) : products.length === 0 ? (
              <div className="empty-state glass">No printing services configured. Launch backend and seed database.</div>
            ) : (
              <div className="products-grid">
                {products.map((product) => (
                  <div key={product.id} className="product-card glass">
                    <img 
                      src={product.imageUrl || "https://images.unsplash.com/photo-1541535650810-10d2b00cf45e?w=500&auto=format&fit=crop"} 
                      alt={product.name} 
                      className="product-image" 
                    />
                    <div className="product-info">
                      <span className="product-category">{product.category}</span>
                      <h3 className="product-name">{product.name}</h3>
                      <p className="product-desc">{product.description}</p>
                      
                      <div className="product-footer">
                        <div className="product-price">
                          ₹{product.pricePerUnit.toFixed(2)}
                          <span>/unit</span>
                        </div>
                        
                        <button 
                          className="btn btn-primary"
                          onClick={() => setSelectedProduct(product)}
                        >
                          <ShoppingBag size={16} />
                          <span>Order</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {currentView === "login" && (
          <div className="auth-wrapper">
            <div className="auth-card glass">
              <div className="auth-header">
                <h2 className="auth-title">Welcome Back</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>Login with your Santkrupa Press account</p>
              </div>
              
              <form onSubmit={handleLoginSubmit}>
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input 
                    type="text" 
                    className="form-control"
                    required
                    value={loginForm.username}
                    onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                    placeholder="Enter username" 
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input 
                    type="password" 
                    className="form-control"
                    required
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    placeholder="••••••••" 
                  />
                </div>
                
                <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "1rem" }}>
                  Sign In
                </button>
              </form>
              
              <div style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                Don't have an account?{" "}
                <span 
                  style={{ color: "var(--secondary)", cursor: "pointer", fontWeight: "600" }}
                  onClick={() => { setCurrentView("register"); clearError(); }}
                >
                  Create one here
                </span>
              </div>
            </div>
          </div>
        )}

        {currentView === "register" && (
          <div className="auth-wrapper">
            <div className="auth-card glass">
              <div className="auth-header">
                <h2 className="auth-title">Create Account</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>Sign up to place custom printing orders</p>
              </div>
              
              <form onSubmit={handleRegisterSubmit}>
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input 
                    type="text" 
                    className="form-control"
                    required
                    value={registerForm.username}
                    onChange={(e) => setRegisterForm({ ...registerForm, username: e.target.value })}
                    placeholder="Choose a username" 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input 
                    type="email" 
                    className="form-control"
                    required
                    value={registerForm.email}
                    onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                    placeholder="name@example.com" 
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input 
                    type="password" 
                    className="form-control"
                    required
                    value={registerForm.password}
                    onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                    placeholder="••••••••" 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Account Role (For testing RBAC!)</label>
                  <select 
                    className="form-control form-select"
                    value={registerForm.role}
                    onChange={(e) => setRegisterForm({ ...registerForm, role: e.target.value })}
                  >
                    <option value="CUSTOMER">Customer (Order placement & history)</option>
                    <option value="ADMIN">Admin (Catalog control & order status updates)</option>
                  </select>
                </div>
                
                <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "1rem" }}>
                  Sign Up
                </button>
              </form>
              
              <div style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                Already registered?{" "}
                <span 
                  style={{ color: "var(--secondary)", cursor: "pointer", fontWeight: "600" }}
                  onClick={() => { setCurrentView("login"); clearError(); }}
                >
                  Sign in instead
                </span>
              </div>
            </div>
          </div>
        )}

        {currentView === "my-orders" && (
          <section>
            <h1 className="section-title">My Print Orders</h1>
            <p className="section-subtitle">Track the status of your current and past printing jobs with Santkrupa Press.</p>
            
            {ordersLoading ? (
              <div className="empty-state glass">Loading orders...</div>
            ) : myOrders.length === 0 ? (
              <div className="empty-state glass">
                <ShoppingBag size={48} style={{ opacity: 0.3, marginBottom: "1rem" }} />
                <p>You haven't placed any printing orders yet.</p>
                <button 
                  className="btn btn-primary" 
                  style={{ marginTop: "1rem" }}
                  onClick={() => setCurrentView("catalog")}
                >
                  Browse Catalog
                </button>
              </div>
            ) : (
              <div className="orders-table-container glass">
                <table className="orders-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Service / Product</th>
                      <th>Quantity</th>
                      <th>Total Cost</th>
                      <th>Delivery Address</th>
                      <th>Design Requirements</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myOrders.map((order) => (
                      <tr key={order.id}>
                        <td style={{ fontWeight: "700" }}>#SP-{order.id}</td>
                        <td>
                          <div style={{ fontWeight: "600" }}>{order.product?.name}</div>
                          <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{order.product?.category}</span>
                        </td>
                        <td>{order.quantity.toLocaleString()} units</td>
                        <td style={{ fontWeight: "700", color: "#818cf8" }}>₹{order.totalPrice.toFixed(2)}</td>
                        <td>{order.deliveryAddress}</td>
                        <td style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                          <span className="user-badge" style={{ display: "inline-flex" }}>
                            <FileText size={12} />
                            {order.designFileUrl}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge status-${order.status.toLowerCase()}`}>
                            {order.status === "PENDING" && <Clock size={12} style={{ marginRight: "0.3rem" }} />}
                            {order.status === "IN_PROGRESS" && <Layers size={12} style={{ marginRight: "0.3rem" }} />}
                            {order.status === "COMPLETED" && <CheckCircle size={12} style={{ marginRight: "0.3rem" }} />}
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {currentView === "admin-panel" && (
          <section>
            <h1 className="section-title">Admin Command Dashboard</h1>
            <p className="section-subtitle">Manage printing services catalog and orchestrate fulfillment workflow statuses.</p>
            
            <div className="admin-dashboard-layout">
              {/* Left Sidebar - Add catalog product */}
              <div className="admin-sidebar glass">
                <h3 style={{ marginBottom: "1.2rem", fontWeight: "700", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Package size={18} color="#6366f1" />
                  Add Print Product
                </h3>
                
                <form onSubmit={handleCreateProduct}>
                  <div className="form-group">
                    <label className="form-label">Service Name</label>
                    <input 
                      type="text" 
                      className="form-control"
                      required
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                      placeholder="e.g. Letterhead Design" 
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select 
                      className="form-control form-select"
                      value={newProduct.category}
                      onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    >
                      <option value="Visiting Cards">Visiting Cards</option>
                      <option value="Banners">Banners</option>
                      <option value="Wedding Cards">Wedding Cards</option>
                      <option value="Pamphlets">Pamphlets</option>
                      <option value="Custom Printing">Custom Printing</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Price per Unit (₹)</label>
                    <input 
                      type="number" 
                      step="0.01"
                      className="form-control"
                      required
                      value={newProduct.pricePerUnit}
                      onChange={(e) => setNewProduct({ ...newProduct, pricePerUnit: e.target.value })}
                      placeholder="0.00" 
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Image URL</label>
                    <input 
                      type="text" 
                      className="form-control"
                      value={newProduct.imageUrl}
                      onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                      placeholder="https://images.unsplash.com/..." 
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea 
                      className="form-control"
                      style={{ height: "80px", resize: "none" }}
                      value={newProduct.description}
                      onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                      placeholder="Enter printing specifications..."
                    />
                  </div>
                  
                  <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "0.5rem" }}>
                    <Plus size={16} />
                    <span>Add Service</span>
                  </button>
                </form>
              </div>

              {/* Right panel - List orders & Catalog */}
              <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
                
                {/* Orders tracking */}
                <div>
                  <h3 style={{ fontWeight: "700", marginBottom: "1rem" }}>All Active Printing Orders</h3>
                  
                  {ordersLoading ? (
                    <div className="empty-state glass">Loading orders list...</div>
                  ) : allOrders.length === 0 ? (
                    <div className="empty-state glass">No printing orders placed by customers yet.</div>
                  ) : (
                    <div className="orders-table-container glass">
                      <table className="orders-table">
                        <thead>
                          <tr>
                            <th>Order ID</th>
                            <th>Customer</th>
                            <th>Service details</th>
                            <th>Cost</th>
                            <th>Instructions</th>
                            <th>Fulfillment Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {allOrders.map((order) => (
                            <tr key={order.id}>
                              <td style={{ fontWeight: "700" }}>#SP-{order.id}</td>
                              <td>
                                <div style={{ fontWeight: "600" }}>{order.customer?.username}</div>
                                <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>{order.customer?.email}</span>
                              </td>
                              <td>
                                <div style={{ fontWeight: "600" }}>{order.product?.name}</div>
                                <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Qty: {order.quantity.toLocaleString()}</span>
                              </td>
                              <td style={{ fontWeight: "700" }}>₹{order.totalPrice.toFixed(2)}</td>
                              <td style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                                <div><MapPin size={10} style={{ marginRight: "0.2rem" }} />{order.deliveryAddress}</div>
                                <div style={{ marginTop: "0.2rem" }}><FileText size={10} style={{ marginRight: "0.2rem" }} />{order.designFileUrl}</div>
                              </td>
                              <td>
                                <select 
                                  className="form-control"
                                  style={{ padding: "0.4rem 0.8rem", width: "140px", fontSize: "0.85rem", fontWeight: "600" }}
                                  value={order.status}
                                  onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                                >
                                  <option value="PENDING">PENDING</option>
                                  <option value="IN_PROGRESS">IN PROGRESS</option>
                                  <option value="COMPLETED">COMPLETED</option>
                                  <option value="CANCELLED">CANCELLED</option>
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Catalog management */}
                <div>
                  <h3 style={{ fontWeight: "700", marginBottom: "1rem" }}>Current Printing Catalog</h3>
                  <div className="orders-table-container glass">
                    <table className="orders-table">
                      <thead>
                        <tr>
                          <th>Image</th>
                          <th>Service Title</th>
                          <th>Category</th>
                          <th>Price / Unit</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.map((product) => (
                          <tr key={product.id}>
                            <td>
                              <img 
                                src={product.imageUrl} 
                                alt={product.name} 
                                style={{ width: "50px", height: "40px", objectFit: "cover", borderRadius: "4px" }} 
                              />
                            </td>
                            <td style={{ fontWeight: "600" }}>{product.name}</td>
                            <td>{product.category}</td>
                            <td>₹{product.pricePerUnit.toFixed(2)}</td>
                            <td>
                              <button 
                                className="btn btn-danger" 
                                style={{ padding: "0.4rem" }}
                                onClick={() => handleDeleteProduct(product.id)}
                              >
                                <Trash size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </div>
          </section>
        )}
      </main>

      {/* Order Modal Form */}
      {selectedProduct && (
        <div className="modal-overlay">
          <div className="modal-content glass">
            <button className="modal-close" onClick={() => setSelectedProduct(null)}>
              <X size={20} />
            </button>
            
            <h3 style={{ fontSize: "1.4rem", fontWeight: "700", marginBottom: "0.5rem" }}>
              Configure Print Order
            </h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
              Ordering: <strong style={{ color: "var(--text-primary)" }}>{selectedProduct.name}</strong>
            </p>
            
            <form onSubmit={handlePlaceOrder}>
              <div className="form-group">
                <label className="form-label">Order Quantity (Units)</label>
                <input 
                  type="number" 
                  min="1"
                  className="form-control"
                  required
                  value={orderQuantity}
                  onChange={(e) => setOrderQuantity(e.target.value)}
                />
                <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "0.3rem", display: "block" }}>
                  Minimum order: 1 unit. Typical corporate batches: 100+ units.
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">Custom Design File URL / Spec Instructions</label>
                <input 
                  type="text" 
                  className="form-control"
                  placeholder="e.g. Link to your Google Drive PDF, or 'Standard layout'"
                  value={designFileUrl}
                  onChange={(e) => setDesignFileUrl(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Fulfillment Delivery Address</label>
                <textarea 
                  className="form-control"
                  style={{ height: "70px", resize: "none" }}
                  required
                  placeholder="Enter full physical address for print shipping"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                />
              </div>

              <div className="price-summary">
                <div className="price-row">
                  <span>Price per Unit:</span>
                  <span>₹{selectedProduct.pricePerUnit.toFixed(2)}</span>
                </div>
                <div className="price-row">
                  <span>Quantity:</span>
                  <span>{parseInt(orderQuantity || 0).toLocaleString()} units</span>
                </div>
                <div className="price-row total">
                  <span>Estimated Total (incl. GST):</span>
                  <span>₹{(selectedProduct.pricePerUnit * (parseInt(orderQuantity) || 0)).toFixed(2)}</span>
                </div>
              </div>

              <div style={{ display: "flex", gap: "1rem", marginTop: "1.5rem" }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  style={{ flex: 1 }}
                  onClick={() => setSelectedProduct(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
                  Place Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
