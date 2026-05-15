import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCurrentUser, refreshToken } from '../store/slices/authSlice';

const AuthInitializer = () => {
  const dispatch = useDispatch();
  const { token, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('token');
      
      if (storedToken && (!token || !isAuthenticated)) {
        // First refresh the token in the state and headers
        dispatch(refreshToken());
        
        try {
          // Then fetch the current user
          await dispatch(fetchCurrentUser()).unwrap();
        } catch (error) {
          console.error('Failed to initialize auth:', error);
          // Token might be invalid, it will be cleared in the rejected case
        }
      }
    };

    initializeAuth();
  }, [dispatch, token, isAuthenticated]);

  return null;
};

export default AuthInitializer; 