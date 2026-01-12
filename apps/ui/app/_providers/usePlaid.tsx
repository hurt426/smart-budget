'use client';

import {
  createContext,
  Dispatch,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from 'react';
import { CraCheckReportProduct } from 'plaid';

interface PlaidState {
  linkSuccess: boolean;
  isItemAccess: boolean;
  isPaymentInitiation: boolean;
  isUserTokenFlow: boolean;
  isCraProductsExclusively: boolean;
  linkToken: string | null;
  accessToken: string | null;
  userToken: string | null;
  itemId: string | null;
  isError: boolean;
  backend: boolean;
  products: string[];
  linkTokenError: {
    error_message: string;
    error_code: string;
    error_type: string;
  };
}

const initialState: PlaidState = {
  linkSuccess: false,
  isItemAccess: true,
  isPaymentInitiation: false,
  isCraProductsExclusively: false,
  isUserTokenFlow: false,
  linkToken: '', // Don't set to null or error message will show up briefly when site loads
  userToken: null,
  accessToken: null,
  itemId: null,
  isError: false,
  backend: true,
  products: ['transactions'],
  linkTokenError: {
    error_type: '',
    error_code: '',
    error_message: '',
  },
};

type PlaidAction = {
  type: 'SET_STATE';
  state: Partial<PlaidState>;
};

interface PlaidContext extends PlaidState {
  dispatch: Dispatch<PlaidAction>;
}

const PlaidContext = createContext<PlaidContext>(initialState as PlaidContext);

const { Provider } = PlaidContext;
export const PlaidProvider: React.FC<{ children: ReactNode }> = (props) => {
  const reducer = (state: PlaidState, action: PlaidAction): PlaidState => {
    switch (action.type) {
      case 'SET_STATE':
        return { ...state, ...action.state };
      default:
        return { ...state };
    }
  };
  const [state, dispatch] = useReducer(reducer, initialState);

  const getInfo = useCallback(async () => {
    const response = await fetch('/api/info', { method: 'POST' });
    if (!response.ok) {
      dispatch({ type: 'SET_STATE', state: { backend: false } });
      return { isPaymentInitiation: false };
    }
    const { products } = await response.json();
    const isPaymentInitiation: boolean = products.includes('payment_initiation');
    const craEnumValues = Object.values(CraCheckReportProduct);
    const isUserTokenFlow: boolean = products.some((product: CraCheckReportProduct) =>
      craEnumValues.includes(product)
    );
    const isCraProductsExclusively: boolean = products.every((product: CraCheckReportProduct) =>
      craEnumValues.includes(product)
    );
    dispatch({
      type: 'SET_STATE',
      state: {
        products,
        isPaymentInitiation,
        isCraProductsExclusively,
        isUserTokenFlow,
      },
    });
    return { isPaymentInitiation, isUserTokenFlow };
  }, [dispatch]);

  const generateUserToken = useCallback(async () => {
    const response = await fetch('api/create_user_token', { method: 'POST' });
    if (!response.ok) {
      dispatch({ type: 'SET_STATE', state: { userToken: null } });
      return;
    }
    const data = await response.json();
    if (data) {
      if (data.error != null) {
        dispatch({
          type: 'SET_STATE',
          state: {
            linkToken: null,
            linkTokenError: data.error,
          },
        });
        return;
      }
      dispatch({ type: 'SET_STATE', state: { userToken: data.user_token } });
      return data.user_token;
    }
  }, [dispatch]);

  const generateToken = useCallback(
    async (isPaymentInitiation: boolean) => {
      // Link tokens for 'payment_initiation' use a different creation flow in your backend.
      const path = isPaymentInitiation
        ? '/api/create_link_token_for_payment'
        : '/api/create_link_token';
      const response = await fetch(path, {
        method: 'POST',
      });
      if (!response.ok) {
        dispatch({ type: 'SET_STATE', state: { linkToken: null } });
        return;
      }
      const data = await response.json();
      if (data) {
        if (data.error != null) {
          dispatch({
            type: 'SET_STATE',
            state: {
              linkToken: null,
              linkTokenError: data.error,
            },
          });
          return;
        }
        dispatch({ type: 'SET_STATE', state: { linkToken: data.link_token } });
      }
      // Save the link_token to be used later in the Oauth flow.
      localStorage.setItem('link_token', data.link_token);
    },
    [dispatch]
  );

  useEffect(() => {
    const init = async () => {
      const { isPaymentInitiation, isUserTokenFlow } = await getInfo(); // used to determine which path to take when generating token
      // do not generate a new token for OAuth redirect; instead
      // setLinkToken from localStorage
      if (window.location.href.includes('?oauth_state_id=')) {
        dispatch({
          type: 'SET_STATE',
          state: {
            linkToken: localStorage.getItem('link_token'),
          },
        });
        return;
      }

      if (isUserTokenFlow) {
        await generateUserToken();
      }
      generateToken(isPaymentInitiation);
    };
    init();
  }, [dispatch, generateToken, generateUserToken, getInfo]);
  return <Provider value={{ ...state, dispatch }}>{props.children}</Provider>;
};

export const usePlaid = () => useContext(PlaidContext);
