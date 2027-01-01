import { createRequest } from "../services/requestService";

const types = ["A+", "A\u2212", "B+", "B\u2212", "AB+", "AB\u2212", "O+", "O\u2212"];

const GetDonorModal = ({
  requestSubmitted,
  setIsRequestModalOpen,
  setRequestSubmitted,
}) => {
  const submitRequest = async (event) => {
    try{
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const payload={
            blood_group: formData.get("blood_group"),
            blood_units_requested: formData.get("units"),
            phone: formData.get("phone"),
            address: formData.get("address"),
            city: formData.get("city"),
            state: formData.get("state"),
            pincode: formData.get("pincode")    
        }
        await createRequest(payload)
        setRequestSubmitted(true);
        setIsRequestModalOpen(false);
    }
    catch(e){
      console.log(e);
    }
  };

  return (
    <div
      className="donor-request-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          setIsRequestModalOpen(false);
        }
      }}
    >
      <section
        className="donor-request-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="donor-request-title"
      >
        <div className="donor-modal-header">
          <div className="donor-modal-topline">
            <span>HELP US FIND THE RIGHT MATCH</span>
            <button
              className="donor-modal-close"
              type="button"
              aria-label="Close request form"
              onClick={() => setIsRequestModalOpen(false)}
            >
              &times;
            </button>
          </div>
          <div className="donor-modal-heading">
            <span className="donor-modal-emblem" aria-hidden="true">
              +
            </span>
            <div>
              <h2 id="donor-request-title">Find a donor</h2>
              <p>Enter the request details below.</p>
            </div>
          </div>
        </div>

        {requestSubmitted ? (
          <div className="donor-modal-confirmation" role="status">
            <span aria-hidden="true">&#10003;</span>
            <div>
              <strong>Details captured for this preview</strong>
              <p>Donor matching and request submission are not connected yet.</p>
            </div>
          </div>
        ) : (
          <form className="donor-request-form" onSubmit={submitRequest}>
            <label className="donor-modal-field">
              Blood group
              <select name="blood_group" defaultValue="" required>
                <option value="" disabled>
                  Select blood group
                </option>
                {types.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <label className="donor-modal-field">
              Blood units
              <input
                name="units"
                type="number"
                min="1"
                max="20"
                placeholder="Number of units"
                required
              />
            </label>

            <label className="donor-modal-field donor-modal-wide">
              Contact phone
              <input
                name="phone"
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength="10"
                placeholder="10-digit phone number"
                title="Enter exactly 10 digits."
                required
              />
            </label>

            <label className="donor-modal-field donor-modal-wide">
              Address
              <input
                name="address"
                autoComplete="street-address"
                placeholder="Hospital or street address"
                required
              />
            </label>

            <label className="donor-modal-field">
              City
              <input
                name="city"
                autoComplete="address-level2"
                placeholder="Your city"
                required
              />
            </label>

            <label className="donor-modal-field">
              State
              <input
                name="state"
                autoComplete="address-level1"
                placeholder="Your state"
                required
              />
            </label>

            <label className="donor-modal-field donor-modal-wide">
              Pincode
              <input
                name="pincode"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength="6"
                autoComplete="postal-code"
                placeholder="6-digit pincode"
                title="Enter exactly 6 digits."
                required
              />
            </label>

            <button className="donor-modal-submit" type="submit">
              Continue <span aria-hidden="true">&#10003;</span>
            </button>
          </form>
        )}

        <p className="donor-modal-footnote">
          In a medical emergency, call your local emergency number.
        </p>
      </section>
    </div>
  );
};
export default GetDonorModal;