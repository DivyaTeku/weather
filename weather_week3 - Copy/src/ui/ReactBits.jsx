import React from 'react';
import './reactbits.css';

export const Card = ({ children, className = '', ...rest }) => (
  <div className={`rb-card ${className}`} {...rest}>{children}</div>
);

export const SmallButton = ({ children, className = '', ...rest }) => (
  <button className={`rb-btn ${className}`} {...rest}>{children}</button>
);

export const Subtle = ({ children, className = '', ...rest }) => (
  <div className={`rb-subtle ${className}`} {...rest}>{children}</div>
);

export default { Card, SmallButton, Subtle };
