
import React from "react";
import { Separator } from "@/components/ui/separator";

const VirtualOfficeTerms: React.FC = () => {
  return (
    <div className="text-sm space-y-4 py-2">
      <p className="text-muted-foreground">Last Updated: {new Date().toLocaleDateString()}</p>
      
      <section>
        <h3 className="font-bold text-lg mb-2">1. Introduction</h3>
        <p>
          Welcome to WorkCentral, Inc. These Terms and Conditions govern your use of our Virtual Office Services. By subscribing to our Virtual Office Services, you agree to these terms in full. If you disagree with these terms, you must not use our services.
        </p>
      </section>
      
      <Separator />
      
      <section>
        <h3 className="font-bold text-lg mb-2">2. Service Definition</h3>
        <p className="mb-2">
          WorkCentral Virtual Office Services include but are not limited to:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Business address services</li>
          <li>Mail handling and forwarding</li>
          <li>Virtual receptionist services</li>
          <li>Meeting room access as specified in your subscription plan</li>
          <li>Additional services as described in your chosen plan</li>
        </ul>
        <p className="mt-2">
          Service availability and features may vary based on your selected plan and geographic location.
        </p>
      </section>
      
      <Separator />
      
      <section>
        <h3 className="font-bold text-lg mb-2">3. Subscription and Billing</h3>
        <ul className="list-disc pl-5 space-y-1">
          <li>Your subscription begins upon payment processing and confirmation.</li>
          <li>All fees are non-refundable except where required by law.</li>
          <li>We offer monthly and annual subscription options with annual subscriptions providing a 10% discount.</li>
          <li>Subscription fees are due in advance for the billing period.</li>
          <li>We reserve the right to modify our pricing with 30 days' notice to current subscribers.</li>
          <li>Failure to pay subscription fees may result in service suspension or termination.</li>
        </ul>
      </section>
      
      <Separator />
      
      <section>
        <h3 className="font-bold text-lg mb-2">4. Using Our Services</h3>
        <ul className="list-disc pl-5 space-y-1">
          <li>You agree to use our services for lawful purposes only, in compliance with all applicable laws and regulations.</li>
          <li>You may not use our services for any illegal or unauthorized purpose.</li>
          <li>The business address provided may only be used for legitimate business correspondence.</li>
          <li>Meeting room usage is subject to availability and must be booked in advance.</li>
          <li>Excess usage beyond your plan allowance will be billed at our standard rates.</li>
        </ul>
      </section>
      
      <Separator />
      
      <section>
        <h3 className="font-bold text-lg mb-2">5. Mail Handling</h3>
        <ul className="list-disc pl-5 space-y-1">
          <li>We will receive and process mail addressed to your business at our address.</li>
          <li>Mail can be forwarded to your designated address, scanned and emailed, or held for collection based on your plan.</li>
          <li>Mail forwarding may incur additional charges based on weight and destination.</li>
          <li>We cannot accept hazardous materials, perishable items, or illegal substances.</li>
          <li>Mail will be held for a maximum of 30 days unless other arrangements are made.</li>
        </ul>
      </section>
      
      <Separator />
      
      <section>
        <h3 className="font-bold text-lg mb-2">6. Virtual Receptionist</h3>
        <ul className="list-disc pl-5 space-y-1">
          <li>Our virtual receptionist services operate during standard business hours (8 AM - 5 PM, Monday through Friday).</li>
          <li>Calls will be answered in your business name as specified during registration.</li>
          <li>Messages will be forwarded to you via email or text based on your preferences.</li>
          <li>Additional receptionist hours may be purchased separately.</li>
        </ul>
      </section>
      
      <Separator />
      
      <section>
        <h3 className="font-bold text-lg mb-2">7. Termination</h3>
        <ul className="list-disc pl-5 space-y-1">
          <li>You may cancel your subscription at any time with 30 days' written notice.</li>
          <li>We reserve the right to terminate services with 14 days' notice if you breach these terms.</li>
          <li>Upon termination, you must cease using our address for any business purposes.</li>
          <li>We may continue to receive mail for up to 30 days after termination, which will be returned to sender.</li>
        </ul>
      </section>
      
      <Separator />
      
      <section>
        <h3 className="font-bold text-lg mb-2">8. Limitation of Liability</h3>
        <p>
          WorkCentral, Inc. is not liable for any indirect, incidental, special, consequential, or punitive damages, including lost profits, arising out of or in connection with these terms, our services, or your use of the business address, regardless of whether such damages were foreseeable.
        </p>
      </section>
      
      <Separator />
      
      <section>
        <h3 className="font-bold text-lg mb-2">9. Privacy and Data Protection</h3>
        <p>
          We collect and process personal information in accordance with our Privacy Policy. By using our services, you consent to such processing and you warrant that all data provided by you is accurate and complete.
        </p>
      </section>
      
      <Separator />
      
      <section>
        <h3 className="font-bold text-lg mb-2">10. Indemnification</h3>
        <p>
          You agree to indemnify and hold harmless WorkCentral, Inc., its officers, directors, employees, and agents from any claims, damages, liabilities, costs, or expenses (including reasonable attorneys' fees) arising from your use of our services or any violation of these terms.
        </p>
      </section>
      
      <Separator />
      
      <section>
        <h3 className="font-bold text-lg mb-2">11. Modifications to Terms</h3>
        <p>
          WorkCentral, Inc. reserves the right to modify these terms at any time. We will provide notice of significant changes. Your continued use of our services after such modifications constitutes your acceptance of the revised terms.
        </p>
      </section>
      
      <Separator />
      
      <section>
        <h3 className="font-bold text-lg mb-2">12. Governing Law</h3>
        <p>
          These terms shall be governed by and construed in accordance with the laws of Nigeria, without regard to its conflict of law provisions.
        </p>
      </section>
      
      <Separator />
      
      <section>
        <h3 className="font-bold text-lg mb-2">13. Contact Information</h3>
        <p>
          For questions about these terms or our services, please contact us at:<br />
          WorkCentral, Inc.<br />
          support@workcentral.com<br />
          +234 800 WORKCENTRAL
        </p>
      </section>
    </div>
  );
};

export default VirtualOfficeTerms;
