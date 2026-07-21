import React, { useEffect, useContext, useState } from 'react';
import { AppContext } from '../../context/AppContext';

const SellerLogin = () => {
  const { isSeller, navigate, registerSeller, loginSeller } = useContext(AppContext);
  const [mode, setMode] = useState('login');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  useEffect(() => {
    if (isSeller) {
      navigate('/seller');
    }
  }, [isSeller, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setFormData({ name: '', email: '', password: '' });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      if (mode === 'register') {
        await registerSeller({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        });
        setMode('login');
        resetForm();
        return;
      }

      await loginSeller({ email: formData.email, password: formData.password });
    } catch (error) {
      // errors are handled in AppContext via toast
    }
  };

  return !isSeller && (
    <div className='min-h-screen flex items-center justify-center bg-slate-50 text-gray-600 p-4'>
      <form onSubmit={submitHandler} className="flex flex-col gap-4 w-full max-w-md p-8 rounded-xl shadow-xl border border-gray-200 bg-white">
        <p className="text-3xl font-semibold text-center text-indigo-600">
          Seller {mode === 'login' ? 'Login' : 'Registration'}
        </p>

        {mode === 'register' && (
          <>
            <div>
              <p>Name</p>
              <input
                name='name'
                value={formData.name}
                onChange={handleChange}
                placeholder='Your name'
                className="border border-gray-200 rounded w-full p-2 mt-1 outline-indigo-500"
                type='text'
                required
              />
            </div>
          </>
        )}

        <div>
          <p>Email</p>
          <input
            name='email'
            value={formData.email}
            onChange={handleChange}
            placeholder='type here'
            className="border border-gray-200 rounded w-full p-2 mt-1 outline-indigo-500"
            type='email'
            required
          />
        </div>

        <div>
          <p>Password</p>
          <input
            name='password'
            value={formData.password}
            onChange={handleChange}
            placeholder='type here'
            className="border border-gray-200 rounded w-full p-2 mt-1 outline-indigo-500"
            type='password'
            required
          />
        </div>

        <button className="bg-indigo-500 hover:bg-indigo-600 text-white w-full py-2 rounded-md transition-all">
          {mode === 'login' ? 'Login' : 'Register'}
        </button>

        <div className="text-sm text-center text-gray-500">
          {mode === 'login' ? (
            <button type='button' onClick={() => { setMode('register'); resetForm(); }} className='text-indigo-600 hover:underline'>Create a seller account</button>
          ) : (
            <button type='button' onClick={() => { setMode('login'); resetForm(); }} className='text-indigo-600 hover:underline'>Already have an account? Login</button>
          )}
        </div>
      </form>
    </div>
  );
};

export default SellerLogin;
