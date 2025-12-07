let _isPaid = false;

export function setPaid(value = true) {
  _isPaid = !!value;
}

export function isPaid() {
  return _isPaid;
}
